/**
 * The server instructions: what geenee tells the model when a Host connects.
 */
import { describe, expect, it } from 'vitest'
import { geenee } from './connector.ts'

describe('the server instructions', () => {
  it('answer as geenee and say what each Viewer is for, by the prefix of its tools', async () => {
    const { serverInfo, instructions } = await geenee().initialize()

    expect(serverInfo.name).toBe('geenee')
    expect(instructions).toMatch(/igv_[^.]*genome browser/)
    expect(instructions).toMatch(/juicebox_[^.]*contact map/)
    expect(instructions).toMatch(/spacewalk_[^.]*3D viewer/)
  })

  it('give the rule for a request that fits more than one Viewer: the one last used that can do it, and ask only when none was', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toContain('use the viewer this conversation last used that can do it')
    expect(instructions).toContain('ask which one is meant only when none of those has been used')
  })

  it('send a track named without a Viewer to igv', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toMatch(/track \(BED, bigWig, peaks\) named without a viewer goes to igv/)
  })

  it('offer, in one line, the companions of an ENCODE CNDB loaded alone, found live by its annotation', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toContain('physical-modeling annotation')
    expect(instructions).toMatch(/CNDB loads alone, offer its companions in one line/)
    expect(instructions).toContain('juicebox_search_encode, type File, filters {"dataset":"/annotations/ENCSR…/"}')
  })

  it('load the subcompartment BED in both igv and Juicebox only as an accepted companion of the CNDB Spacewalk shows', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toMatch(/offer its companions in one line[^]*If accepted, its BED goes to igv and Juicebox\./)
    expect(instructions).not.toMatch(/an annotation's subcompartment BED goes to/)
  })

  it('have igv and Juicebox follow the chromosome Spacewalk is on, with all they show, only while a companion of its ENCODE CNDB is shown', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toMatch(/While Spacewalk shows that CNDB and igv or Juicebox shows a companion, igv and Juicebox follow Spacewalk's chromosome with all they show/)
    expect(instructions).toContain('replica3_chr7: chr7')
    expect(instructions).toContain("read Spacewalk's state each turn")
  })

  it("move igv and Juicebox to Spacewalk's chromosome as soon as the companions load, not only on later turns", async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toMatch(/If accepted,[^]*Once the companions load, move igv and Juicebox to Spacewalk's chromosome/)
  })

  it('offer, once the companions load, to color the CNDB by its subcompartment BED', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toContain("Once the companions load, move igv and Juicebox to Spacewalk's chromosome and offer to color the CNDB by its BED.")
  })

  it("remove the previous CNDB's companions, and only those, when Spacewalk loads a different ensemble, saying so in one line", async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toContain("When Spacewalk loads a different ensemble, remove only the previous CNDB's companions from igv and Juicebox (not a measured .hic); say so in one line.")
    expect(instructions).toContain('Reloading the same CNDB keeps them')
  })

  it('give Spacewalk a locus, the chromosome of its group, and no zoom or tracks', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).not.toContain('They have no locus')
    expect(instructions).toMatch(/spacewalk_[^]*no zoom or tracks; their locus is the chromosome of the group shown/)
  })

  it('speak of three Viewers, never of two or both', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions).toContain('three viewers')
    expect(instructions).not.toMatch(/\b(two|both) viewers\b/i)
    expect(instructions).toMatch(/IGV, Juicebox and Spacewalk tabs/)
  })

  it('fit what Hosts read: the opening rule in the first 512 characters, and all of it in 2,048', async () => {
    const { instructions } = await geenee().initialize()

    expect(instructions!.slice(0, 512)).toContain('open_geenee')
    expect(instructions!.slice(0, 512)).toContain('room')
    expect(instructions!.length).toBeLessThanOrEqual(2048)
  })

  it('say, in the first 512 characters, to call open_geenee first, before any other geenee tool, greetings included, and first again once a Room has expired', async () => {
    const opening = (await geenee().initialize()).instructions!.slice(0, 512)

    expect(opening).toContain('Call open_geenee first in a conversation, before any other geenee tool')
    for (const greeting of ['"hello geenee"', '"launch geenee"', '"hi igv"']) expect(opening).toContain(greeting)
    expect(opening).toContain('even when the user only greets')
    expect(opening).toContain('has expired')
  })

  it('are given whether or not the Upstreams can be reached', async () => {
    const { initialize, igv, juicebox } = geenee()
    igv.unreachable = true
    juicebox.unreachable = true

    expect((await initialize()).instructions).toContain('open_geenee')
  })
})
