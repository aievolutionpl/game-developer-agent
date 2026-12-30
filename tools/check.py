"""Local checks for the skill library. Standard library only."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
errors = []
def check(condition, message):
    if not condition:
        errors.append(str(message))

index = (root / 'README.md').read_text(encoding='utf8')
skills = sorted(root.glob('skills/*/SKILL.md'))
check(len(skills) >= 3, 'Missing skills')
for path in skills:
    data = path.read_text(encoding='utf8')
    header = data.split('---', 2)
    check(len(header) == 3 and not header[0] and
          'name: ' + path.parent.name in header[1].splitlines() and
          re.search(r'^description: \S', header[1], re.M), path)
    check(path.relative_to(root).as_posix() in index, f'Not indexed: {path}')
for path in root.rglob('*.md'):
    for link in re.findall(r'\]\(([^)]+)\)', path.read_text(encoding='utf8')):
        if not link.startswith(('https://','http://','#')):
            check((path.parent / link.split('#')[0]).is_file(), f'{path}: {link}')
for name in ['mechaniki','game-feel','realizm-3d']:
    path = root / 'skills/game-experience/references' / (name + '.md')
    data = path.read_text(encoding='utf8')
    check('https://' in data, f'Missing source: {name}')
    check(re.findall(r'^(\d+)\. ', data, re.M) == list(map(str, range(1,21))), name)
if errors:
    raise SystemExit('\n'.join(errors))
print(f'OK: {len(skills)} skills, 3 core catalogs, local links')
