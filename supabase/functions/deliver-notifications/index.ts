import { run } from './worker.ts'

// Only these two Edge Runtime bindings are needed by the server entry point.
declare const Deno: {
  env: { get(name: string): string | undefined }
  serve(handler: (request: Request) => Promise<Response>): void
}

Deno.serve((request) => run(request, (name) => Deno.env.get(name), fetch))
