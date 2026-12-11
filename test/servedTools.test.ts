/**
 * How a Viewer's hidden and withheld tools shape what geenee serves, against a
 * made-up Upstream whose text names both.
 */
import { describe, expect, it } from 'vitest'
import { CNDB_COMPANIONS, COMPANION_REMOVAL, TRACK_COLORING } from '../src/instructions.ts'
import { IGV, JUICEBOX, SPACEWALK, serveTools } from '../src/servedTools.ts'
import type { Tool } from '../src/upstream.ts'

const UPSTREAM_TOOLS: Tool[] = [
  { name: 'open_viewer', description: 'Opens the Viewer.', inputSchema: { type: 'object' } },
  { name: 'get_shareable_url', description: 'Gives the Shareable URL.', inputSchema: { type: 'object' } },
  {
    name: 'zoom_in',
    description: 'Zooms in. Call open_viewer first; get_shareable_url afterwards gives a link.',
    inputSchema: { type: 'object' },
  },
]

describe("a Viewer's withheld tools", () => {
  it('are not served, and neither are its hidden tools', () => {
    const { tools } = serveTools(IGV, UPSTREAM_TOOLS)

    expect(tools.map(({ tool }) => tool.name)).toEqual(['igv_zoom_in'])
  })

  it('are named as they are in Upstream text, while a hidden tool is named as open_geenee', () => {
    const { tools, reply } = serveTools(IGV, UPSTREAM_TOOLS)

    expect(tools[0].tool.description).toBe('Zooms in. Call open_geenee first; get_shareable_url afterwards gives a link.')
    expect(reply({ content: [{ type: 'text', text: 'Use open_viewer or get_shareable_url.' }] }).content[0].text).toBe(
      'Use open_geenee or get_shareable_url.',
    )
  })
})

describe("a Viewer's hidden tools", () => {
  it("are, for Juicebox, both named as open_geenee, while its create_shareable_url is still served", () => {
    const { tools, reply } = serveTools(JUICEBOX, [
      { name: 'get_juicebox_url', description: 'Gives the join link.', inputSchema: { type: 'object' } },
      { name: 'join_room', description: 'Joins a Room.', inputSchema: { type: 'object' } },
      { name: 'create_shareable_url', description: 'Call get_juicebox_url or join_room first.', inputSchema: { type: 'object' } },
    ])

    expect(tools.map(({ tool }) => tool.name)).toEqual(['juicebox_create_shareable_url'])
    expect(tools[0].tool.description).toBe('Call open_geenee or open_geenee first.')
    expect(reply({ content: [{ type: 'text', text: 'Use join_room.' }] }).content[0].text).toBe('Use open_geenee.')
  })
})

describe("the companions of an ENCODE CNDB", () => {
  it("are told of in the descriptions of the Spacewalk tools that load a CNDB or change its chromosome, for Hosts that give the model no server instructions", () => {
    const { tools } = serveTools(SPACEWALK, [
      { name: 'load_ensemble', description: 'Loads an ensemble.', inputSchema: { type: 'object' } },
      { name: 'select_ensemble_group', description: 'Selects a group.', inputSchema: { type: 'object' } },
      { name: 'reset_camera', description: 'Frames the structure.', inputSchema: { type: 'object' } },
    ])
    const described = Object.fromEntries(tools.map(({ tool }) => [tool.name, tool.description]))

    expect(described.spacewalk_load_ensemble).toBe(`Loads an ensemble.\n\n${CNDB_COMPANIONS}\n\n${COMPANION_REMOVAL}`)
    expect(described.spacewalk_select_ensemble_group).toBe(`Selects a group.\n\n${CNDB_COMPANIONS}`)
    expect(described.spacewalk_reset_camera).toBe('Frames the structure.')
    expect(CNDB_COMPANIONS).toMatch(/CNDB loads alone, offer its companions in one line/)
    expect(CNDB_COMPANIONS).toMatch(/When Spacewalk loads another ensemble, remove only the previous CNDB's companions/)
  })
})

describe("removing a previous CNDB's companions", () => {
  it('says how each companion comes out, where only another ensemble loads', () => {
    expect(COMPANION_REMOVAL).toContain('remove its BED from igv and Juicebox with igv_remove_track and juicebox_remove_track')
    expect(COMPANION_REMOVAL).toContain('close the Juicebox panel showing its .hic with juicebox_close_panel')
  })

  it('unloads the .hic from the last panel, which cannot be closed, and leaves no map behind', () => {
    expect(COMPANION_REMOVAL).toContain('When that is the last panel, unload its .hic with juicebox_unload_map instead.')
    expect(COMPANION_REMOVAL).not.toMatch(/stays|no Juicebox tool clears a map/)
  })

  it('tells the user in one line what was removed', () => {
    expect(COMPANION_REMOVAL).toContain('Say in one line what was removed.')
  })

  it('leaves a measured .hic alone', () => {
    expect(COMPANION_REMOVAL).toContain('Never remove a measured .hic.')
  })
})

describe('coloring a CNDB by its subcompartment BED', () => {
  const described = () => {
    const { tools } = serveTools(SPACEWALK, [
      { name: 'load_ensemble', description: 'Loads an ensemble.', inputSchema: { type: 'object' } },
      { name: 'set_track_coloring', description: 'Colors the structure from a track.', inputSchema: { type: 'object' } },
      { name: 'clear_track_coloring', description: 'Clears track coloring.', inputSchema: { type: 'object' } },
    ])
    return Object.fromEntries(tools.map(({ tool }) => [tool.name, tool.description]))
  }

  it('is offered where a CNDB loads, and told of on the tool that colors it, for Hosts that give the model no server instructions', () => {
    const { spacewalk_load_ensemble, spacewalk_set_track_coloring, spacewalk_clear_track_coloring } = described()

    expect(spacewalk_load_ensemble).toMatch(/Once the companions load, [^.]*offer to color the CNDB by its BED\./)
    expect(spacewalk_set_track_coloring).toBe(`Colors the structure from a track.\n\n${TRACK_COLORING}`)
    expect(spacewalk_clear_track_coloring).toBe('Clears track coloring.')
  })

  it('is offered in one line once the companions load, and done with the BED found by the same search', () => {
    expect(TRACK_COLORING).toMatch(/Once a CNDB's companions load, offer in one line to color the CNDB by its subcompartment BED\./)
    expect(TRACK_COLORING).toMatch(/If accepted, call spacewalk_set_track_coloring with that BED's URL and name, from the search that found the companions\./)
  })

  it('is offered only for the companion BED, and done from another only when the user asks, naming it', () => {
    expect(TRACK_COLORING).toContain('Offer only for that BED; color from any other BED only when the user asks, naming the track.')
  })

  it('is cleared, and the user told why, when the Viewer could not draw it', () => {
    expect(TRACK_COLORING).toContain("If the reply says the Viewer couldn't draw it, call spacewalk_clear_track_coloring and tell the user why.")
  })

  it('ends with another ensemble or a color ramp picked on the Viewer, said only if asked', () => {
    expect(TRACK_COLORING).toMatch(/ends when Spacewalk loads another ensemble or the user picks a color ramp on the Viewer; mention this only if asked\./)
  })
})
