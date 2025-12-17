/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { createPieceCIDStream } from './piece-hasher'

const PIECE_CID = 'bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka'

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url)
    const shouldValidate = url.searchParams.has('validate')
    console.log(`Content verification is ${shouldValidate ? 'enabled' : 'disabled'}`)
    const originUrl = new URL(`/piece/${PIECE_CID}`, env.ORIGIN)
    console.log(`Fetching ${originUrl}`)
    const response = await fetch(originUrl)
    if (!response.ok) {
      console.log(`Failed to fetch piece data from origin: ${response.status} ${response.statusText}`)
      return response
    }

    if (!response.body) {
      console.log('Origin response has no body')
      return response
    }

    if (!shouldValidate) {
      console.log('Skipping content verification as requested')
      return response
    }

    const { stream: pieceCidStream, getPieceCID } = createPieceCIDStream()

    console.log('Starting content verification...')
    const { promise: responseFinishedPromise, resolve: responseFinished } = Promise.withResolvers()

    const responseFinishedStream = new TransformStream({
      flush() {
        console.log('Response finished')
        responseFinished(null)
      },
    })

    const responseStream = response.body.pipeThrough(pieceCidStream).pipeThrough(responseFinishedStream)

    ctx.waitUntil(
      (async () => {
        await responseFinishedPromise
        const calculatedPieceCid = getPieceCID()
        console.log(`Requested PieceCID: ${PIECE_CID}\nReceived PieceCID: ${calculatedPieceCid?.toString()}`)
        console.log(`Content verification result: ${calculatedPieceCid?.toString() === PIECE_CID ? 'OK' : 'MISMATCH'}`)
      })(),
    )

    return new Response(responseStream, response)
  },
} satisfies ExportedHandler<Env>
