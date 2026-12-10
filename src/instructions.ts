/**
 * What to do with the companions of an ENCODE CNDB. Some Hosts (ChatGPT) do not
 * give the model the server instructions, so geenee also adds this to the
 * descriptions of the Spacewalk tools that load a CNDB or change its chromosome
 * (servedTools.ts): those reach the model in every Host.
 */
export const CNDB_COMPANIONS = `An ENCODE physical-modeling annotation holds a CNDB and its companions, a simulated .hic and a subcompartment BED. When its CNDB loads alone, offer its companions in one line, found with juicebox_search_encode, type File, filters {"dataset":"/annotations/ENCSR…/"}. If accepted, its BED goes to igv and Juicebox. Once the companions load, move igv and Juicebox to Spacewalk's chromosome. While Spacewalk shows that CNDB and igv or Juicebox shows a companion, igv and Juicebox follow Spacewalk's chromosome with all they show, a measured .hic too; read Spacewalk's state each turn. Following ends when Spacewalk loads another ensemble or no companion is shown.`

/**
 * Coloring a CNDB from its subcompartment BED: the conversational counterpart
 * of the checkbox beside each track in the full Spacewalk app's IGV panel. The
 * server instructions have no room left for it, so geenee gives it only in the
 * descriptions of spacewalk_load_ensemble and spacewalk_set_track_coloring
 * (servedTools.ts), which reach the model in every Host.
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

igv_ tools drive the igv genome browser: loci, genes, genome tracks, and ENCODE and 4DN track search.

juicebox_ tools drive the Juicebox contact map viewer: Hi-C maps (.hic), their normalization, color, panels and tracks, and map search.

spacewalk_ tools drive the Spacewalk 3D viewer: 3D chromatin from .sw or .cndb ensembles, with no zoom or tracks; their locus is the chromosome of the group shown (replica3_chr7: chr7).

When a request names a viewer, or what only one shows, use its tools. A track (BED, bigWig, peaks) named without a viewer goes to igv. When a request fits more than one viewer ("zoom in", "go to MYC", "remove a track"), use the viewer this conversation last used that can do it, and ask which one is meant only when none of those has been used. Use several viewers only when asked or told here.

${CNDB_COMPANIONS}

A tool changes its own viewer only; the page shows the last one called until the user picks one with the IGV, Juicebox and Spacewalk tabs.

To show the Card again so others can join, call share_geenee.`
