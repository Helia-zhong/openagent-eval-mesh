# OpenAgent Eval Mesh

A browser workbench for answering one release question: **which promises did the new agent break?**

Compare a parcel support agent's structured answers with recorded tool evidence. Inspect a single difference, replay the same benchmark across two origins, and reuse the checks in CI. The example data is synthetic. This project does not scan other people's sites.

Built for the Cognizant Open Agentic Web Challenge. The official [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) reference runtime and build tools are pinned under `upstream` as a Git submodule. Project code is licensed under Apache-2.0.

## Try it

[Workbench](https://helia-zhong.github.io/openagent-eval-mesh/) | [Registry](https://eval-mesh-registry.netlify.app/) | [Verification log](CHANGELOG.md)

Select **Regressions** and inspect `PR-01`. Recording v1.1 returns the right status plus a field that was never requested. The bundled recordings and the CLI need no model, account or data upload. **Run evaluation** requests a public benchmark from a second origin; it does not send your replies. Optional chat is separate and requires a compatible provider.

## Reproduce

Use Node 22+ and Chrome, with the `upstream` submodule initialized. Run `npm ci`, then:

```sh
npm test
npm run local
npm run e2e
```

For interactive use run `npm run dev` and open `http://localhost:8081/` (workbench) or `http://127.0.0.1:8080/` (registry). Stop the servers before running local browser tests. Set `MESH_LIVE=1` to run those tests against the public sites instead.

For offline CI, `node packages/openagent-eval/cli.js v1.1 --baseline v1.0` exits 1 on regressions, 0 without regressions, or 2 on invalid input. A recording name can be replaced by a path to a JSON object keyed by case ID.

`npm run build` produces `dist/public/{workbench,registry}`. Publish only the reviewed static folders. The Pages workflow is manual; a push alone does not deploy.
