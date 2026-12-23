# Books platform: source code

Source of the page published on the branch `books-site`. Unpack into `/home/claude/books/`.
Not here on purpose (they are in the project documents): the Cloudflare worker, the tests, book content, texts and answer keys.

- Also needed: `gladiator-source.zip` unpacked to `/home/claude/glad/` (fonts, Gladiator content), `platform/kw_ru.json` saved as `books/gladiator/kw_ru.json`, and `icons/`, `fonts/`, `sw.js`, `manifest.webmanifest` from `books-site` in `site/`.
- Build: `python3 prep_gladiator.py`, then `python3 build.py` writes `site/index.html`.
- Test: save `platform/t.py.txt` and `platform/t_star.py.txt` from the project as `test/t.py`, `test/t_star.py`; any short `test/tone.wav`; `python3 test/serve.py &`; then run both.
