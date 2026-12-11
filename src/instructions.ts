/**
 * What to do with the companions of an ENCODE CNDB. Some Hosts (ChatGPT) do not
 * give the model the server instructions, so geenee also adds this to the
 * descriptions of the Spacewalk tools that load a CNDB or change its chromosome
 * (servedTools.ts): those reach the model in every Host.
 */
export const CNDB_COMPANIONS = `An ENCODE physical-modeling annotation holds a CNDB and companions: a simulated .hic and a subcompartment BED. When its CNDB loads alone, offer its companions in one line, found with juicebox_search_encode, type File, filters {"dataset":"/annotations/ENCSR…/"}. If accepted, its BED goes to igv and Juicebox. Once the companions load, move igv and Juicebox to Spacewalk's chromosome and offer to color the CNDB by its BED. While Spacewalk shows that CNDB and igv or Juicebox shows a companion, igv and Juicebox follow Spacewalk's chromosome with all they show, a measured .hic too; read Spacewalk's state each turn. When Spacewalk loads another ensemble, remove only the previous CNDB's companions, as spacewalk_load_ensemble says (not a measured .hic). Reloading the same CNDB keeps them.`

/**
 * How a previous CNDB's companions come out when Spacewalk loads another
 * ensemble, added to the description of spacewalk_load_ensemble
 * (servedTools.ts), as the server instructions have no room for it. No Juicebox
 * tool clears a map, and close_panel cannot close the last panel, so a .hic in
 * the last panel stays until aidenlab/juicebox-mcp#41 gives Juicebox a way.
 */
export const COMPANION_REMOVAL = `To remove a previous CNDB's companions: remove its BED from igv and Juicebox with igv_remove_track and juicebox_remove_track, and close the Juicebox panel showing its .hic with juicebox_close_panel. When that is the last panel, the .hic stays: no Juicebox tool clears a map. Never remove a measured .hic. Say in one line what was removed and what stays.`

/**
 * Coloring a CNDB from its subcompartment BED: the conversational counterpart
 * of the checkbox beside each track in the full Spacewalk app's IGV panel.
 * CNDB_COMPANIONS makes the offer; this says how to act on it, and is added to
 * the description of spacewalk_set_track_coloring (servedTools.ts), as the
 * server instructions have no room for it.
 */
export const TRACK_COLORING = `Once a CNDB's companions load, offer in one line to color the CNDB by its subcompartment BED. If accepted, call spacewalk_set_track_coloring with that BED's URL and name, from the search that found the companions. Offer only for that BED; color from any other BED only when the user asks, naming the track. If the reply says the Viewer couldn't draw it, call spacewalk_clear_track_coloring and tell the user why. Track coloring ends when Spacewalk loads another ensemble or the user picks a color ramp on the Viewer; mention this only if asked.`

/**
 * The server instructions: what the three Viewers are for, and how to treat a
 * request that fits more than one. The server cannot see the conversation, so
 * choosing a Viewer is the model's work, from tool names, descriptions and this text.
 *
 * Hosts differ in how much they read: what matters most is in the first 512
 * characters, and all of it is within 2,048.
 */
export const INSTRUCTIONS = `geenee shows three viewers on one page. Call open_geenee first in a conversation, before any other geenee tool, even when the user only greets geenee or a viewer ("hello geenee", "launch geenee", "hi igv"), and first again when a tool says the Room has expired. It opens the viewers, shows geenee's Card and gives a Room id to pass as room on every other call.

igv_ tools drive the igv genome browser: loci, genes, tracks, ENCODE and 4DN search.

juicebox_ tools drive the Juicebox contact map viewer: Hi-C maps (.hic), normalization, color, panels, tracks, map search.

spacewalk_ tools drive the Spacewalk 3D viewer: .sw or .cndb chromatin ensembles, with no zoom or tracks; their locus is the chromosome of the group shown (replica3_chr7: chr7).

When a request names a viewer, or what only one shows, use its tools. A track (BED, bigWig, peaks) named without a viewer goes to igv. When a request fits several viewers ("go to MYC", "remove a track"), use the viewer this conversation last used that can do it, and ask which one is meant only when none of those has been used. Use several only when asked or told here.

${CNDB_COMPANIONS}

A tool changes its own viewer only; the page shows the last one called or picked with the IGV, Juicebox and Spacewalk tabs.`
