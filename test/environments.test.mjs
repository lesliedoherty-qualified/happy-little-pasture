import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { isPublished, PAGES } from "../scripts/self-hosted/pages.mjs";

const read = (path) => readFileSync(new URL(`../site/${path}`, import.meta.url), "utf8");
const tokens = { qa: "NNKOBMxLzpLiFU4f", "642": "oZmyapJibDbNgGvo" };

function hosted(hostname, search) {
  const window = { location: { hostname, search } };
  const context = vm.createContext({ window, URLSearchParams, document: { write() {} } });
  vm.runInContext(read("config.js"), context);
  vm.runInContext(read("js/piper-loader.js"), context);
  return window.PASTURE_STATUS;
}

test("Hosted defaults to Local on localhost and QA team 3 on Pages", () => {
  assert.equal(hosted("localhost", "").env, "local");
  const status = hosted("example.github.io", "");
  assert.equal(status.env, "qa");
  assert.equal(status.token, tokens.qa);
  assert.deepEqual([...status.environments], ["local", "qa", "642"]);
  assert.deepEqual([...read("index.html").matchAll(/data-env="(\w+)"/g)].map((m) => m[1]), [...status.environments]);
});

for (const [env, token] of Object.entries(tokens)) {
  test(`${env}: both hosted scripts and every published install use the selected team`, () => {
    const status = hosted("localhost", `?env=${env}&q_state=false&float=true`);
    assert.equal(status.headSrc, `https://app1.qualified-dev.com/qualified-head.js?token=${token}`);
    assert.equal(status.widgetSrc, `https://app1.qualified-dev.com/qualified.js?token=${token}`);
    for (const [id, page] of Object.entries(PAGES)) {
      assert.equal(isPublished(id, env), !!page.publish);
      if (!page.publish) continue;
      const html = read(`${id}.${env}.html`);
      assert.ok(html.includes(`qualified('initialize', '${token}')`), id);
      if (page.head === "token") assert.ok(html.includes(status.headSrc), id);
      assert.ok(html.includes(`href="./?env=${env}" data-nav="hosted"`), id);
      assert.ok(html.includes(`href="${id}.${env}.html" aria-current="page"`), id);
      for (const team of Object.keys(tokens)) {
        assert.match(html, new RegExp(`href="${id}\\.${team}\\.html"[^>]*data-keep-query>`));
      }
      assert.match(html, /src="(?:qualified-qa|cdn\/qa)\/qualified-[\da-f]+\.js"/);
    }
  });
}
