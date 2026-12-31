"""Local checks for the skill library. Standard library only."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
errors = []
def check(condition, message):
    if not condition:
        errors.append(str(message))

index = (root / 'README.md').read_text(encoding='utf8')
skills = sorted(root.glob('skills/*/SKILL.md')) + sorted(root.glob('en/skills/*/SKILL.md'))
routes = (root / 'AGENTS.md').read_text(encoding='utf8')
evals = (root / 'evals/README.md').read_text(encoding='utf8')
check(bool(skills), 'Missing skills')
for path in skills:
    english = path.relative_to(root).parts[0] == 'en'
    index = (root / ('README.en.md' if english else 'README.md')).read_text(encoding='utf8')
    routes = (root / ('AGENTS.en.md' if english else 'AGENTS.md')).read_text(encoding='utf8')
    evals = (root / ('en/evals.md' if english else 'evals/README.md')).read_text(encoding='utf8')
    data = path.read_text(encoding='utf8')
    check(path.relative_to(root).as_posix() in routes, f'Not routed: {path}')
    check(f'| {path.parent.name} |' in evals, f'No eval: {path}')
    check(re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', path.parent.name) and len(path.parent.name) <= 64, path)
    # This collection intentionally supports a strict single-line YAML subset.
    check(re.fullmatch(r'---\nname: [a-z0-9-]+\ndescription: [^\n]{1,1024}\n---\n[\s\S]+', data), f'Invalid metadata: {path}')
    desc = next((line[13:] for line in data.splitlines() if line.startswith('description: ')), '')
    check(desc.strip() and ': ' not in desc and ' #' not in desc, f'Unsafe plain YAML: {path}')
    header = data.split('---', 2)
    check(len(header) == 3 and not header[0] and
          'name: ' + path.parent.name in header[1].splitlines() and
          re.search(r'^description: \S', header[1], re.M), path)
    check(path.relative_to(root).as_posix() in index, f'Not indexed: {path}')
for path in root.rglob('*.md'):
    prose = re.sub(r'^ *```.*?^ *```', '', path.read_text(encoding='utf8'), flags=re.M | re.S)  # code is not a link
    links = re.findall(r'\]\(([^)]+)\)', prose) + re.findall(r'(?:src|srcset)="([^"]+)"', prose)
    for link in links:
        if not link.startswith(('https://','http://','#')):
            check((path.parent / link.split('#')[0]).is_file(), f'{path}: {link}')
catalogs = sorted(p for skill in skills for p in (skill.parent / 'references').glob('*.md'))
total = 0
check(bool(catalogs), 'Missing catalogs')
for path in catalogs:
    data = path.read_text(encoding='utf8')
    check('https://' in data, f'Missing source: {path}')
    numbers = [int(x) for x in re.findall(r'^(\d+)\. ', data, re.M)]
    check(numbers and numbers == list(range(1, len(numbers)+1)), f'Numbering: {path}')
    total += len(numbers)
    skill = (path.parents[1] / 'SKILL.md').read_text(encoding='utf8')
    check(f'references/{path.name}' in skill, f'Unlinked: {path}')
def bundled(base):
    return {p.relative_to(base).as_posix(): p for d in ('scripts', 'assets') for p in base.glob(f'*/{d}/**/*')
            if p.is_file() and '__pycache__' not in p.parts}
polish, english = bundled(root / 'skills'), bundled(root / 'en/skills')
for name in sorted(polish.keys() | english.keys()):
    same = name in polish and name in english and polish[name].read_bytes() == english[name].read_bytes()
    check(same, f'Copies of {name} differ between languages')
# Count the design library separately from workflows, recipes and asset lists.
for base in (root / 'skills', root / 'en/skills'):
    entries = []
    for folder in ('game-experience', 'game-director', 'game-level-design', 'game-art-direction', 'game-npc-ai'):
        for ref in (base / folder / 'references').glob('*.md'):
            if ref.name == 'iteration.md':
                continue
            rows = re.findall(r'^\d+\. (.+)$', ref.read_text(encoding='utf8'), re.M)
            check(len(rows) == 20, f'Expected 20 techniques in {ref}')
            entries.extend(rows)
    check(len(entries) == len(set(entries)) == 300, f'Expected 300 distinct techniques in {base}')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'OK: 300 techniques per language, {len(skills)} localized skills, {len(catalogs)} catalogs, {total} entries across both languages, local links and eval coverage')
