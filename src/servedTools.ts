/**
 * The tools geenee serves for one Viewer, made from the tools its Upstream
 * lists. The names geenee serves are its own contract (ADR 0001).
 */
import { CNDB_COMPANIONS, COMPANION_REMOVAL, TRACK_COLORING } from './instructions.ts'
import type { Tool, ToolResult } from './upstream.ts'

export interface Viewer {
  /** The Viewer as geenee names it to the model. */
  name: 'igv' | 'Juicebox' | 'Spacewalk'
  /** Starts the name of every tool that drives this Viewer. */
  prefix: 'igv' | 'juicebox' | 'spacewalk'
  /** The Upstream's own tool for opening this Viewer: its reply carries the Viewer's Join link for a Room. */
  openTool: string
  /** The Join link in a reply of `openTool`, null when it carries none. Each Upstream puts it under a name of its own. */
  joinLink(reply: ToolResult): string | null
  /**
   * Upstream tools geenee does not serve because open_geenee stands in for
   * them, so text naming one names open_geenee: a Viewer is only ever opened
   * inside the Workspace (ADR 0002).
   */
  hidden: string[]
  /**
   * Upstream tools geenee does not serve and that nothing stands in for, so
   * that, unlike a hidden tool, text naming one is left as it is.
   */
  withheld: string[]
  /**
   * How the Upstream is told which Room a call is for. The igv and Spacewalk
   * Upstreams take it as the `room` argument. The Juicebox Upstream acts on the Room of the
   * call's MCP session, and a session it has bound to no Room has the Room
   * whose id is the session id, so geenee sends the Room id as the session.
   */
  roomGoesIn: 'argument' | 'session'
  /**
   * How geenee learns whether this Viewer is connected in a Room: an Upstream
   * tool that changes nothing in the Viewer, and what its reply says.
   */
  connection: { tool: string; connected(reply: ToolResult): boolean }
  /**
   * Set for a Viewer whose Upstream refuses every tool but `openTool` in a Room
   * it has not opened, so that geenee opens the Room there itself (#45).
   * `probe` is an Upstream tool that changes nothing in the Viewer and answers
   * with an error when the Upstream does not have the Room open, as when its
   * own clock has expired it. Unlike `openTool`, it leaves the Room's news
   * where it is.
   */
  roomOpened?: { probe: string }
  /**
   * Text geenee adds to the descriptions of some of this Viewer's tools, keyed
   * by the Upstream's name for each. It names tools by the names geenee serves.
   * Descriptions reach the model in every Host; the server instructions do not.
   */
  addenda?: Record<string, string>
}

/** geenee's own tool: it opens the Workspace, and so every Viewer. */
export const OPEN_GEENEE = 'open_geenee'

/** geenee's other tool: it shows the Card of a Room again, for Guests. */
export const SHARE_GEENEE = 'share_geenee'

/** Reads the Join link from the field of a reply's structured content that an Upstream puts it under. */
function joinLinkUnder(field: string): (reply: ToolResult) => string | null {
  return ({ isError, structuredContent }) => {
    const link = structuredContent?.[field]
    return !isError && typeof link === 'string' ? link : null
  }
}

export const IGV: Viewer = {
  name: 'igv',
  prefix: 'igv',
  openTool: 'open_viewer',
  joinLink: joinLinkUnder('joinUrl'),
  hidden: ['open_viewer'],
  // A Shareable URL holds only the igv Viewer's own state; geenee will have its own link for every Viewer (#34).
  withheld: ['get_shareable_url'],
  roomGoesIn: 'argument',
  // The igv Upstream asks the Viewer for its summary, and answers with an error when no Viewer is in the Room.
  connection: { tool: 'read_session_summary', connected: (reply) => !reply.isError },
}
export const JUICEBOX: Viewer = {
  name: 'Juicebox',
  prefix: 'juicebox',
  openTool: 'get_juicebox_url',
  joinLink: joinLinkUnder('joinUrl'),
  hidden: ['get_juicebox_url', 'join_room'],
  withheld: [],
  roomGoesIn: 'session',
  // The Juicebox Upstream answers from its own count of the Viewers in the Room.
  connection: {
    tool: 'get_server_status',
    connected: (reply) => reply.content.some((block) => block.text?.includes('Browser Connected: Yes')),
  },
}
export const SPACEWALK: Viewer = {
  name: 'Spacewalk',
  prefix: 'spacewalk',
  openTool: 'open_viewer',
  // The Spacewalk Upstream names its Join link `roomLink`.
  joinLink: joinLinkUnder('roomLink'),
  hidden: ['open_viewer'],
  // As for igv, a Shareable URL holds only this Viewer's own state (#34). read_viewer_count is geenee's own way of
  // learning whether Spacewalk is connected, and tells the model nothing that read_viewer_state does not.
  withheld: ['get_shareable_url', 'read_viewer_count'],
  roomGoesIn: 'argument',
  // The Spacewalk Upstream counts the Viewers in the Room, and says so in its structured content.
  connection: {
    tool: 'read_viewer_count',
    connected: ({ isError, structuredContent }) => !isError && typeof structuredContent?.viewers === 'number' && structuredContent.viewers > 0,
  },
  // Spacewalk's Room has a real opened state: its Upstream refuses every tool but open_viewer in a Room it never opened.
  roomOpened: { probe: 'read_viewer_count' },
  // A CNDB loads, or its chromosome changes, only through load_ensemble and select_ensemble_group. CNDB_COMPANIONS
  // offers track coloring; set_track_coloring says how it is done. Another ensemble loads only through load_ensemble,
  // so it alone says how the previous CNDB's companions come out.
  addenda: {
    load_ensemble: `${CNDB_COMPANIONS}\n\n${COMPANION_REMOVAL}`,
    select_ensemble_group: CNDB_COMPANIONS,
    set_track_coloring: TRACK_COLORING,
  },
}

/** A tool as geenee serves it, and the name its Upstream knows it by. */
export interface ServedTool {
  tool: Tool
  upstreamName: string
}

/** The name geenee serves an Upstream's tool under. A name that already says which Viewer it belongs to is left alone. */
function servedName({ prefix }: Viewer, upstreamName: string): string {
  return upstreamName.startsWith(`${prefix}_`) ? upstreamName : `${prefix}_${upstreamName}`
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Rewrites text from a Viewer's Upstream so that it names tools by the names
 * geenee serves. An Upstream's descriptions and replies name its tools by their
 * own names ("call read_session_summary first"); a hidden tool is named as
 * open_geenee, which stands in for it, and a withheld tool, which nothing
 * stands in for, keeps its own name. A name inside a longer word, a path or a
 * link is not a tool being named, and is left alone.
 */
function renamer(viewer: Viewer, upstreamTools: Tool[]): (text: string) => string {
  const served = new Map(
    upstreamTools.filter((tool) => !viewer.withheld.includes(tool.name)).map((tool) => [tool.name, servedName(viewer, tool.name)]),
  )
  for (const name of viewer.hidden) served.set(name, OPEN_GEENEE)
  // Longest first, so that a name is never matched as the start of a longer one.
  const names = [...served.keys()].sort((a, b) => b.length - a.length)
  const named = new RegExp(`(?<![\\w/.=-])(${names.map(escapeRegExp).join('|')})(?![\\w/=-])`, 'g')
  return (text) => text.replace(named, (name) => served.get(name)!)
}

/** Applies `rename` to every description in a JSON Schema, however deep. */
function renameDescriptions<Node>(node: Node, rename: (text: string) => string): Node {
  if (Array.isArray(node)) return node.map((item) => renameDescriptions(item, rename)) as Node
  if (node === null || typeof node !== 'object') return node
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      key === 'description' && typeof value === 'string' ? rename(value) : renameDescriptions(value, rename),
    ]),
  ) as Node
}

/**
 * Every tool takes the Room id back from the model, and must: without it geenee
 * cannot tell an Upstream which Room a call is for. An Upstream tool that
 * already takes `room` keeps its own description of it.
 */
const ROOM_ARGUMENT = {
  type: 'string',
  description: `The Room id geenee was opened with, as given in the reply of ${OPEN_GEENEE}. Pass it on every call.`,
}

function withRoomArgument(inputSchema: Tool['inputSchema']): Tool['inputSchema'] {
  return {
    ...inputSchema,
    properties: { ...inputSchema.properties, room: inputSchema.properties?.room ?? ROOM_ARGUMENT },
    required: [...(inputSchema.required ?? []).filter((name) => name !== 'room'), 'room'],
  }
}

export interface ServedTools {
  tools: ServedTool[]
  /** A reply from the Upstream, as geenee passes it on: its text names tools by the names geenee serves. */
  reply(result: ToolResult): ToolResult
}

/** A served tool's description: the Upstream's, then geenee's addendum to it, if either. */
function describe(description: string | undefined, addendum: string | undefined): { description?: string } {
  const parts = [description, addendum].filter((part) => part !== undefined)
  return parts.length === 0 ? {} : { description: parts.join('\n\n') }
}

export function serveTools(viewer: Viewer, upstreamTools: Tool[]): ServedTools {
  const rename = renamer(viewer, upstreamTools)
  const tools = upstreamTools
    .filter((tool) => !viewer.hidden.includes(tool.name) && !viewer.withheld.includes(tool.name))
    .map((tool) => ({
      tool: {
        ...tool,
        name: servedName(viewer, tool.name),
        ...describe(tool.description === undefined ? undefined : rename(tool.description), viewer.addenda?.[tool.name]),
        inputSchema: withRoomArgument(renameDescriptions(tool.inputSchema, rename)),
      },
      upstreamName: tool.name,
    }))
  return {
    tools,
    reply: (result) => ({
      ...result,
      content: result.content.map((block) => (typeof block.text === 'string' ? { ...block, text: rename(block.text) } : block)),
    }),
  }
}
