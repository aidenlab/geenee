/**
 * The server instructions: what the three Viewers are for, and how to treat a
 * request that fits more than one. The server cannot see the conversation, so
 * choosing a Viewer is the model's work, from tool names, descriptions and this text.
 *
 * Hosts differ in how much they read: what matters most is in the first 512
 * characters, and all of it is within 2,048.
 */
export const INSTRUCTIONS = `geenee shows three viewers on one page. Call open_geenee first in a conversation, before any other geenee tool, even when the user only greets geenee or a viewer ("hello geenee", "launch geenee", "hi igv"), and first again when a tool says the Room has expired. It opens all three viewers, shows geenee's Card and gives a Room id: pass it as room on every other call.

igv_ tools drive the igv genome browser: a locus or gene, tracks along a genome, and ENCODE and 4DN track search.

juicebox_ tools drive the Juicebox contact map viewer: Hi-C maps (.hic). Use them for maps, normalization, color, panels and tracks, and Hi-C map search.

spacewalk_ tools drive the Spacewalk 3D viewer: 3D chromatin from .sw or .cndb ensembles. They have no zoom or tracks; their locus is the chromosome of the group shown (replica3_chr7: chr7).

When a request names a viewer, or something only one shows, use that viewer's tools. A track (BED, bigWig, peaks) named without a viewer goes to igv; an annotation's subcompartment BED goes to igv and Juicebox. When a request fits more than one viewer ("zoom in", "go to MYC", "remove the second track"), use the viewer this conversation last used that can do it, and ask which one is meant only when none of those has been used. Use several viewers only when asked or told here.

An ENCODE physical-modeling annotation holds a CNDB and its companions, a simulated .hic and a subcompartment BED. When its CNDB loads alone, offer its companions in one line, found with juicebox_search_encode, type File, filters {"dataset":"/annotations/ENCSR…/"}. While Spacewalk shows that CNDB and igv or Juicebox shows a companion, igv and Juicebox follow Spacewalk's chromosome with all they show, a measured .hic too; read Spacewalk's state each turn. This ends when Spacewalk loads another ensemble or no companion is shown.

A tool changes its own viewer only; the page shows the last one called until the user picks one with the IGV, Juicebox and Spacewalk tabs.

To show the Card again so others can join, call share_geenee.`
