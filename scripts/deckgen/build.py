"""이력서 파일 — deckgen(정본 04-templates/deckgen)으로 슬라이드 3종 · 워드 3종을 굽고 미리보기 그림을 만든다.

사용: (eunji 폴더에서)
  npx vite-node scripts/deckgen/export-profile.ts      # profile.ts → build/deckgen/profile.json
  <deckgen>/.venv/bin/python scripts/deckgen/build.py  # → public/files/*.pptx · *.docx · *.pdf, public/preview/<id>/NN.jpg, src/data/docs.json

원칙
- 사실은 profile.ts 원문만 쓴다. 슬라이드는 칸 한도(예 요점 110자)가 있어 줄인 문장을 쓰고(아래 SLIDE_TEXT — 원문의 사실 · 수치만 남겼다),
  워드에는 같은 장의 body 로 원문 전체를 그대로 넣는다(교재 모드에서 body 는 워드에만 들어간다).
- deckgen 은 정본 클론을 그대로 부른다(direct 방식). 사본을 두지 않는다.
"""
import json, os, re, shutil, subprocess, sys, glob

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DECKGEN = os.environ.get('DECKGEN', os.path.abspath(os.path.join(ROOT, '..', '..', '04-templates', 'deckgen')))
PY = os.path.join(DECKGEN, '.venv', 'bin', 'python')
WORK = os.path.join(ROOT, 'build', 'deckgen')
FILES = os.path.join(ROOT, 'public', 'files')
# 미리보기 그림은 두 폴더로 나눈다(2026-12-04 애본님) — 학생이 깃허브 웹에 올릴 때 한 번에 100개 넘으면 거부된다.
#   preview-docs = PDF · 워드 쪽 그림, preview-slides = 슬라이드 장 그림. scripts/pack-student.sh 가 두 묶음으로 나눠 담는다.
PREV_DIRS = {'slides': 'preview-slides', 'docs': 'preview-docs'}
PUB = os.path.join(ROOT, 'public')
# 워드 문서 색 — 사이트와 같은 다크퍼플 · 로열퍼플(2026-12-04 애본님). basic 은 brand colors, 인쇄형은 print_palette.
WORD_COLORS = {'navy': '26124A', 'blue': '6A3FB5', 'tint': 'F3EFFB', 'btint': 'D9C8F5', 'line': 'E8E2F0', 'soft': 'FAF8FD',
               'accn': '45336A', 'cnum': 'EDE6F7', 'grey': 'E3D9F4'}
PURPLE = {'label': '다크퍼플 · 로열퍼플', 'deep': '#26124A', 'mid': '#6A3FB5', 'accent': '#8F5FE8', 'accent_text': '#6A3FB5', 'light': '#C9ADF7',
          'pale': '#F1EBFA', 'tint': '#F3EFFB', 'line': '#DDD0F1', 'rule': '#26124A', 'mix': ['violet', 'wine']}
P = json.load(open(os.path.join(WORK, 'profile.json'), encoding='utf-8'))
person, career, projects = P['person'], P['career'], P['projects']
AMOUNTS = [('동양메이저.시멘트 차세대', 100, '100억원'), ('동양매직 차세대', 47, '47억원'), ('해양환경공단 유지보수(3년)', 34.8, '3480백만원')]
ADV = P['advisory']
AI = P['aiSkill']

# ── 슬라이드용 요약(원문 사실 · 수치만, 칸 한도 안) ─────────────────
SLIDE_TEXT = {
  'koem-ifrs': [
    ('데이터 검증', '변경된 감가상각 · 손상차손 처리 로직에 맞게 마이그레이션 데이터와 시스템 처리 결과 검증'),
    ('원인 구분', '데이터 불일치 문의를 분석해 프로그램 로직 문제와 현업 업무 처리 차이를 구분'),
    ('안정화', '시스템 오픈 이후 발생하는 오류를 안정화'),
  ],
  'koem-firmbanking': [
    ('정합성 확보', '펌뱅킹 연동 프로젝트에서 금융거래 데이터의 정합성 확보 지원'),
    ('원인 분석', '업무 프로세스와 데이터 흐름을 확인하여 장애 및 오류 원인 분석'),
  ],
  'fursys-cost': [
    ('그룹사 유지보수', '퍼시스 홀딩스, 퍼시스, 일룸, 시디즈, 바로스 등 그룹사 회계 시스템 유지보수'),
    ('프로그램 설계', '제조원가 자동 전표 생성 프로그램 설계'),
  ],
  'magic-sm': [
    ('파트 리더', '재무회계 유지보수 파트 리더 — 전반적인 재무회계의 프로세스를 담당'),
    ('설계 · 개발', '프로세스 및 프로그램 설계, 작성, 테스트'),
    ('인력 관리', '외주업체 인력 관리'),
  ],
  'magic-ng': [
    ('담당 모듈', '재무회계 Oracle ERP 채권, 채무, 세무 업무 담당 · 전 Set-Up 담당'),
    ('To-Be 모델', 'AS-IS 분석 및 고객사에 최적화된 To-Be 모델 정의'),
    ('요구사항 · 설계', '고객사의 니즈를 파악하여 요구사항 정의, 프로그램을 설계, 테스트'),
    ('일정 관리', '담당 파트를 관리 감독하고 일정을 관리'),
  ],
  'systems-ng': [
    ('담당 모듈', '재무회계 Oracle ERP 채권, 채무, 고정자산 업무 담당 · 전 Set-Up 담당'),
    ('To-Be 모델', 'AS-IS 분석 및 고객사에 최적화된 To-Be 모델 정의'),
    ('요구사항 · 설계', '고객사의 니즈를 파악하여 요구사항 정의, 프로그램을 설계, 테스트'),
    ('일정 관리', '담당 파트를 관리 감독하고 일정을 관리'),
  ],
  'major-ng': [
    ('담당 모듈', '재무회계 Oracle ERP 고정자산, 세무 업무 담당 · 전 Set-Up 담당'),
    ('To-Be 모델', 'AS-IS 분석 및 고객사에 최적화된 To-Be 모델 정의'),
    ('요구사항 · 설계', '고객사의 니즈를 파악하여 요구사항 정의, 프로그램을 설계, 작성, 테스트'),
    ('일정 관리', '담당 파트를 관리 감독하고 일정을 관리'),
  ],
}
CAP_EVIDENCE = ['차세대 프로젝트 3건 재무회계 구축', '공공기관 · 그룹사 ERP 유지보수', 'IFRS 전환 검증 · 펌뱅킹 정합성', 'DB Procedure · SQL · Forms', '유지보수 파트 리더 · 전문가 위원']
CONTACT = ' · '.join(x for x in (person['email'], person['phone']) if x) or 'eunji.jobability.co.kr'

def paras(*xs):
    return '\n\n'.join(x for x in xs if x)

def role(j): return ' / '.join(x for x in (j['team'], j['role']) if x)

def ch_profile(f):
    return {'title': '프로필', 'ses': '프로필', 'slides': [
        {'type': f'{f}_cover', 'eyebrow': 'PORTFOLIO', 'title': f'{person["name"]}<br>**Oracle ERP 재무회계**',
         'sub': person['tagline'], 'desc': '차세대 ERP 구축부터 공공기관 유지보수까지 재무회계 시스템 15년 9개월.',
         'chips': ['차세대 구축', '유지보수', '데이터 검증', '평가 전문위원'],
         'stat': {'v': '15년 9개월', 'k': '총 경력', 'sd': '차세대 프로젝트 3건 · 유지보수 리드'},
         'box': {'k': '연락처', 'v': '\n'.join(x for x in (person['email'], person['phone']) if x) or CONTACT}, 'org': person['name'], 'date': '2026. 12.'},
        {'type': f'{f}_photo', 'eyebrow': 'PROFILE', 'title': f'**{person["name"]}** · Oracle ERP 재무회계',
         'sub': '서울여자대학교 멀티미디어통신공학 · 경영학 복수전공',
         'image': {'src': os.path.join(ROOT, 'public', 'photo.jpg'), 'alt': f'{person["name"]} 사진'}, 'side': 'left',
         'caption': person['email'] or 'eunji.jobability.co.kr',
         'points': [{'st': 'Oracle ERP 재무회계 구축', 'sd': '차세대 3건 — 채권 · 채무 · 고정자산 · 세무 Set-Up'},
                    {'st': '재무회계 시스템 유지보수', 'sd': '해양환경공단 · 퍼시스 그룹 · 동양 계열사'},
                    {'st': '평가 · 자문', 'sd': '울산정보산업진흥원 전문가 위원 (2026.11 ~)'}]},
        {'type': f'{f}_metrics', 'eyebrow': 'RESULTS', 'title': '숫자로 보는 경력',
         'stats': [{'v': '15년 9개월', 'k': '총 경력', 'sd': 'Oracle ERP 재무회계 (2008 ~ 2025)'},
                   {'v': '3건', 'k': '차세대 프로젝트', 'sd': '동양메이저 · 동양시스템즈 · 동양매직'},
                   {'v': '100억원', 'k': '최대 프로젝트 금액', 'sd': '동양메이저.시멘트 차세대'},
                   {'v': '5년 5개월', 'k': '해양환경공단 ERP', 'sd': '재무회계 · 예산 · 구매 · 방제 시스템'}],
         'bars': [{'label': a, 'value': v, 'max': 100, 'text': t} for a, v, t in AMOUNTS],
         'foot': '막대 = 원문에 금액이 적힌 프로젝트'},
        {'type': f'{f}_table', 'eyebrow': 'CAPABILITIES', 'title': '업무역량', 'head': ['업무역량', '근거'],
         'rows': [[c['title'], CAP_EVIDENCE[i]] for i, c in enumerate(P['competencies'])], 'widths': [1, 2]},
        {'type': f'{f}_metrics', 'eyebrow': 'AI SKILLS', 'title': 'AI 활용역량 평가',
         'stats': [{'v': f'{AI["score"]}점', 'k': f'종합 「{AI["band"]}」', 'sd': 'ai-skill 평가 (2026.12)'},
                   {'v': f'{AI["job"]["score"]}점', 'k': f'직무별 ({AI["job"]["name"]})', 'sd': f'{AI["job"]["correct"]}/{AI["job"]["total"]} 정답'},
                   {'v': '100점', 'k': '프롬프트 작성', 'sd': '여섯 영역 중 가장 높음'},
                   {'v': '93점', 'k': '윤리 · 보안', 'sd': '개인정보 · 기밀 · 저작권'}],
         'bars': [{'label': f['name'], 'value': f['score'], 'max': 100, 'text': f'{f["score"]}'} for f in P['aptitude']['fields']],
         'foot': '막대 = IT 분야 적성 진단 · 가까운 분야 다섯 (모두 「잘 맞음」)'},
        {'type': f'{f}_table', 'eyebrow': 'AI SKILLS', 'title': 'AI 활용역량 · 여섯 영역', 'head': ['영역', '점수', '수준'],
         'rows': [[a['name'], f'{a["score"]}점', '활용'] for a in AI['areas']], 'widths': [3, 2, 2]},
        {'type': f'{f}_cards', 'eyebrow': 'ADVISORY', 'title': '평가 · 자문',
         'cards': [{'num': '01', 'st': f'{ADV["org"]} 전문가 위원', 'sd': f'{ADV["period"]} · {ADV["term"]}'},
                   {'num': '02', 'st': '선정 · 중간 · 단계 · 결과 평가', 'sd': '사업 및 계약 평가'},
                   {'num': '03', 'st': '사업추진계획 · 예산 자문', 'sd': '장기·연도별 사업추진계획, 예산 조정·배분 과제관리'}]},
    ]}

def ch_career(f):
    return {'title': '경력', 'ses': '경력', 'slides': [
        {'type': f'{f}_section', 'eyebrow': 'CAREER', 'num': '01', 'title': '경력', 'lead': person['career'],
         'items': ['해양환경공단 Oracle ERP 유지보수', '퍼시스 그룹 회계 시스템 유지보수', '동양네트웍스 사내 ERP 유지보수', '동양매직 유지보수 · 차세대 3건']},
        {'type': f'{f}_steps', 'eyebrow': 'CAREER', 'title': '경력 흐름',
         'items': [{'st': j['org'][:24], 'sd': f'{j["period"]} · {j["line"]}'[:70]} for j in reversed(career)]},
        {'type': f'{f}_table', 'eyebrow': 'CAREER', 'title': '경력사항', 'head': ['회사', '기간', '부서 / 직급', '담당 업무'],
         'rows': [[j['org'], j['period'], role(j), j['line'][:30]] for j in career], 'widths': [3, 3, 3, 6]},
    ]}

def ch_projects(f):
    slides = [{'type': f'{f}_section', 'eyebrow': 'PROJECTS', 'num': '02', 'title': '프로젝트',
               'lead': f'차세대 구축 · 유지보수 리드 · 회계 기준 전환 · 금융 연동 {len(projects)}건', 'items': [p['title'][:70] for p in projects[:4]]}]
    for p in projects:
        panel = [{'k': '소속', 'v': p['org'][:60]}, {'k': '기간', 'v': p['period']}]
        if p['amount']: panel.append({'k': '금액', 'v': p['amount']})
        if p['modules']: panel.append({'k': '모듈', 'v': ' · '.join(p['modules'])})
        slides.append({'type': f'{f}_points', 'eyebrow': f'프로젝트 {p["no"]} · {p["category"]}'[:40], 'title': p['title'][:40], 'meta': p['period'][:40],
            'items': [{'st': st, 'sd': sd} for st, sd in SLIDE_TEXT[p['id']]], 'panel': {'title': '개요', 'items': panel}})
    return {'title': '프로젝트', 'ses': '프로젝트', 'slides': slides}

def ch_education(f):
    rows = [['학력', f'{e["school"]} {e["major"]}'[:30], e['period']] for e in P['education']] + \
           [['자격', f'{c["name"]} ({c["org"]})', c['date']] for c in P['certifications']] + [['수상', f'{a["title"]} ({a["org"]})', a['date']] for a in P['awards']]
    tr = [[t['date'], t['org'][:16], t['title'][:30]] for t in P['trainings']]
    return {'title': '학력 · 교육', 'ses': '학력 · 교육', 'slides': [
        {'type': f'{f}_table', 'eyebrow': 'EDUCATION', 'title': '학력 · 자격 · 수상', 'head': ['구분', '이름', '시점'], 'rows': rows, 'widths': [2, 7, 2]},
        {'type': f'{f}_table', 'eyebrow': 'TRAINING', 'title': '교육이수', 'head': ['기간', '기관', '과정'], 'rows': tr, 'widths': [4, 3, 5]},
        {'type': f'{f}_cards', 'eyebrow': 'SKILLS', 'title': '보유기술', 'cards': [{'st': g['group'], 'sd': ', '.join(g['items'])[:150]} for g in P['skills']]},
    ]}

def ch_closing(f):
    return {'title': '마무리', 'ses': '연락처', 'slides': [
        {'type': f'{f}_closing', 'eyebrow': 'CONTACT', 'title': '감사합니다', 'lead': person['tagline'],
         'checks': [{'st': 'Oracle ERP 재무회계 구축', 'sd': '차세대 3건 — 채권 · 채무 · 고정자산 · 세무 Set-Up'},
                    {'st': '시스템 운영 · 유지보수', 'sd': '해양환경공단 · 퍼시스 그룹 · 동양 계열사'},
                    {'st': '데이터 검증', 'sd': 'IFRS 전환 마이그레이션 검증, 펌뱅킹 정합성'},
                    {'st': '평가 · 자문', 'sd': '울산정보산업진흥원 전문가 위원 (2026.11 ~ 2028.10)'}],
         'band': 'eunji.jobability.co.kr', 'contacts': [x for x in (person['email'], person['phone']) if x] or [CONTACT]}]}

# ── 산출물 목록 ─────────────────────────────────────────────────
SLIDES = [
    ('slides-mono', 'mono', '슬라이드 · 미니멀형', '흰 바탕 · 검정 글자 · 주홍 한 점. 면접 발표용'),
    ('slides-night', 'night', '슬라이드 · 지표형', '어두운 바탕 · 민트 숫자. 경력 수치를 앞세운 발표용'),
    ('slides-journal', 'journal', '슬라이드 · 보고서형', '아이보리 · 버건디 · 명조 제목. 기관 · 공공 제출용'),
]
WORDS = [
    ('word-letter', ['letter'], '자기소개서 (기본형)', '경력 요약 · 회사별 경력(본인 글) · 데이터 · AI · 평가 · 입사 후 포부. 회사마다 고쳐 쓰는 판',
     {'theme': 'basic', 'title': f'{person["name"]} 자기소개서', 'subtitle': person['role']}),
    ('word-resume', ['profile', 'career', 'education', 'letter'], '이력서 (기본형)', '표지 · 차례 · 프로필 · 경력사항 · 학력 · 자격 · 교육 · 자기소개서. 워드에서 고쳐 쓰는 기본판',
     {'theme': 'basic', 'title': f'{person["name"]} 이력서', 'subtitle': person['role']}),
    ('word-detail', ['detail', 'projects'], '경력기술서 (기본형)', '회사 소개 · 담당 업무 · 프로젝트 7건 — 경력기술서 원문 그대로',
     {'theme': 'basic', 'title': f'{person["name"]} 경력기술서', 'subtitle': person['role']}),
    ('word-all', ['profile', 'career', 'detail', 'projects', 'education', 'letter'], '종합본 (인쇄형)', '이력서 · 경력기술서 · 프로젝트 · 자기소개서를 한 권으로. 다크퍼플 인쇄판',
     {'theme': 'print', 'print_color': 'darkpurple', 'print_palette': PURPLE, 'print_motif': 'nodes', 'guide': False, 'chapter_end': False, 'glossary': False, 'index': False,
      'title': f'{person["name"]} 이력서 · 경력기술서', 'subtitle': person['role']}),
]

# ── 워드용 장 — 장 머리(cover) + 절(section, 원문 전체) ──
def bch(title, sub, sections):
    return {'title': title, 'ses': title, 'slides': [{'type': 'cover', 'ses': title, 'title': title, 'sub': sub}] +
            [{'type': 'section', 'title': t, 'body': b} for t, b in sections]}

def w_profile():
    return bch('프로필', person['tagline'], [
        ('소개', paras(f'**{person["role"]}** · {person["career"]}', person['summary'], f'**연락처** {CONTACT}')),
        ('숫자로 보는 경력', paras(*[f'**{h["value"]}** {h["label"]} — {h["note"]}' for h in P['highlights']])),
        ('업무역량', paras(*[f'**{i + 1}. {c["title"]}**\n{c["body"]}' for i, c in enumerate(P['competencies'])])),
        w_aptitude(),
        ('AI 활용역량 평가', paras(f'{AI["source"]} — 종합 **{AI["score"]}점 「{AI["band"]}」**, 직무별 평가({AI["job"]["name"]}) **{AI["job"]["score"]}점** ({AI["job"]["correct"]}/{AI["job"]["total"]}), 공통 진단 객관식 {AI["common"]["correct"]}/{AI["common"]["total"]}',
            *[f'**{a["name"]} {a["score"]}** — {a["short"]}' for a in AI['areas']], AI['bandNote'], f'**{AI["mentorBy"]}** {AI["mentor"]}')),
    ])

def w_career():
    return bch('경력사항', person['career'], [
        ('경력사항', paras(*[f'**{j["period"]}** {j["org"]} {role(j)} — {j["line"]}' for j in career])),
        ('평가 · 자문', paras(f'**{ADV["period"]}** {ADV["org"]} {ADV["title"]} ({ADV["term"]})', *['· ' + r for r in ADV['roles']], ADV['status'])),
    ])

def w_detail():
    def body(j):
        parts = [f'**기간** {j["period"]}', f'**회사 소개** {j["about"]}' + (f' ({j["scale"]})' if j['scale'] else '')]
        if j['id'] == 'tongyang-mfg':
            parts.append('**직급** ' + ' → '.join(f'{s["title"]} ({s["period"]})' for s in P['tongyangSteps'][:2]))
        for g in j['groups']:
            parts.append(paras(f'**{g["title"]}** ({g["period"]})', *['· ' + l for l in g['lines']]))
        return paras(*parts)
    return bch('경력기술서', '회사 소개와 담당 업무', [(f'{j["org"]} — {role(j)}', body(j)) for j in career])

def w_projects():
    def body(p):
        parts = [f'**[{p["category"]}]**', f'**기간** {p["period"]}', f'**소속** {p["org"]}']
        if p['amount']: parts.append(f'**프로젝트 금액** {p["amount"]}')
        if p['modules']: parts.append(f'**담당 모듈** {" · ".join(p["modules"])}')
        parts.append(paras('**담당 업무**', *['· ' + it for it in p['items']]))
        if p['stack']: parts.append(f'**기술** {", ".join(p["stack"])}')
        return paras(*parts)
    return bch('프로젝트', f'프로젝트 {len(projects)}건', [(f'프로젝트 {p["no"]} {p["title"]}', body(p)) for p in projects])

def w_education():
    return bch('학력 · 자격 · 교육', '학력 · 자격 · 수상 · 교육이수 · 보유기술', [
        ('학력', paras(*[f'**{e["period"]}** {e["school"]} {e["major"]}' for e in P['education']])),
        ('자격 · 수상', paras(*[f'**{c["date"]}** {c["name"]} ({c["org"]})' for c in P['certifications']], *[f'**{a["date"]}** {a["title"]} ({a["org"]})' for a in P['awards']])),
        ('교육이수', paras(*[f'**{t["date"]}** {t["title"]}' + (f' ({t["note"]})' if t['note'] else '') + f' — {t["org"]}' for t in P['trainings']])),
        ('보유기술', paras(*[f'**{g["group"]}** {", ".join(g["items"])}' for g in P['skills']])),
    ])

def w_letter():
    return bch('자기소개서', f'{person["name"]} · {person["role"]}', [
        (c['title'], paras(*([f'**{c["lead"]}**'] if c['lead'] else []), *c['paragraphs'])) for c in P['coverLetter']])

def w_aptitude():
    A = P['aptitude']
    return ('IT 분야 적성 진단', paras(f'{A["source"]} — 가장 높은 성향 **{A["headline"]}**: {A["topNote"]}',
        '**성향 점수** ' + ' · '.join(f'{t["name"]} {t["score"]}' for t in A['traits']),
        *[f'**{f["name"]} {f["score"]}점 ({f["level"]})** — {f["desc"]}' for f in A['fields']]))

CH = {'letter': w_letter, 'profile': w_profile, 'career': w_career, 'detail': w_detail, 'projects': w_projects, 'education': w_education}

def run(*args, cwd=None):
    r = subprocess.run([PY, '-m', 'deckgen', *args], cwd=cwd or DECKGEN, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip()
    if r.returncode != 0:
        print(out[-3000:]); raise SystemExit(f'deckgen 실패: {args[:2]}')
    return out

def brand(dirpath, book=None):
    b = {'course': f'{person["name"]} 포트폴리오', 'cover_note': f'{person["name"]} 포트폴리오', 'font': 'Pretendard',
         'font_dir': os.path.join(DECKGEN, 'deckgen', 'fonts'), 'serif_font': 'Noto Serif KR'}
    if book: b['book'] = book; b['colors'] = WORD_COLORS
    json.dump(b, open(os.path.join(dirpath, 'brand.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def preview_pdf(pdf, pid, width):
    d = os.path.join(PUB, PREV_DIRS['slides' if pid.startswith('slides') else 'docs'], pid); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    subprocess.run(['pdftoppm', '-jpeg', '-jpegopt', 'quality=82', '-scale-to-x', str(width), '-scale-to-y', '-1', pdf, os.path.join(d, 'p')], check=True)
    pages = sorted(glob.glob(os.path.join(d, 'p-*.jpg')))
    for i, f in enumerate(pages, 1): os.rename(f, os.path.join(d, f'{i:02d}.jpg'))
    return len(pages)

def main():
    os.makedirs(FILES, exist_ok=True)
    shutil.rmtree(os.path.join(PUB, 'preview'), ignore_errors=True)   # 옛 한 폴더 판
    for v in PREV_DIRS.values(): os.makedirs(os.path.join(PUB, v), exist_ok=True)
    manifest = []
    for sid, fam, name, desc in SLIDES:
        d = os.path.join(WORK, sid); shutil.rmtree(d, ignore_errors=True); os.makedirs(d); brand(d)
        slides = []
        for ch in (ch_profile, ch_career, ch_projects, ch_education, ch_closing):
            slides += [{k: v for k, v in s.items() if k not in ('body', 'book')} for s in ch(fam)['slides']]
        spec = {'no': 1, 'ses': '포트폴리오', 'title': f'{person["name"]} 포트폴리오', 'slides': slides}
        sp = os.path.join(d, 'deck.json'); json.dump(spec, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        out = os.path.join(d, f'{sid}.pptx')
        print(run('build', sp, '-o', out, '--brand', os.path.join(d, 'brand.json'), '--check').splitlines()[-1])
        run('preview', out, '-o', os.path.join(d, 'preview'), '--pdf-only')
        pdf = glob.glob(os.path.join(d, 'preview', '*.pdf'))[0]
        shutil.copy(out, os.path.join(FILES, f'eunji-{sid}.pptx')); shutil.copy(pdf, os.path.join(FILES, f'eunji-{sid}.pdf'))
        n = preview_pdf(pdf, sid, 960)
        manifest.append({'id': sid, 'kind': 'slides', 'name': name, 'desc': desc, 'pages': n,
                         'file': f'/files/eunji-{sid}.pptx', 'fileName': f'{person["name"]}_{name.replace(" · ", "_").replace(" ", "")}.pptx',
                         'pdf': f'/files/eunji-{sid}.pdf'})
    for wid, chs, name, desc, book in WORDS:
        d = os.path.join(WORK, wid); shutil.rmtree(d, ignore_errors=True); os.makedirs(d); brand(d, book)
        files = []
        for i, c in enumerate(chs, 1):
            deck = CH[c]()
            if len(chs) > 1:   # 장 번호 — ses 가 제목과 같으면 차례가 「프로필 · 프로필」 이 된다
                deck['ses'] = deck['slides'][0]['ses'] = f'{i:02d}'
            else:
                deck['ses'] = deck['slides'][0]['ses'] = person['name']
            fp = os.path.join(d, f'{i:02d}_{c}.json'); json.dump(deck, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); files.append(fp)
        out = os.path.join(d, wid)
        print(run('book', *files, '-o', out, '--format', 'pdf,docx', '--brand', os.path.join(d, 'brand.json'), '--check').splitlines()[-1])
        shutil.copy(out + '.docx', os.path.join(FILES, f'eunji-{wid}.docx')); shutil.copy(out + '.pdf', os.path.join(FILES, f'eunji-{wid}.pdf'))
        n = preview_pdf(out + '.pdf', wid, 720)
        manifest.append({'id': wid, 'kind': 'word', 'name': name, 'desc': desc, 'pages': n,
                         'file': f'/files/eunji-{wid}.docx', 'fileName': f'{person["name"]}_{name.split(" (")[0].replace(" · ", "_").replace(" ", "")}.docx',
                         'pdf': f'/files/eunji-{wid}.pdf'})
    # 사이트 화면을 인쇄한 PDF 2종(npm run pdf)도 미리보기를 만든다
    for pid, f, name, desc in [('pdf-resume', 'eunji-resume.pdf', '이력서 PDF', '사이트 「이력서」 화면을 인쇄한 판. 바로 제출하기 좋은 PDF'),
                               ('pdf-detail', 'eunji-career-detail.pdf', '경력기술서 PDF', '회사 소개 · 담당 업무를 인쇄한 판'),
                               ('pdf-letter', 'eunji-cover-letter.pdf', '자기소개서 PDF', '사이트 「자기소개서」 화면을 인쇄한 판')]:
        src = os.path.join(FILES, f)
        if not os.path.exists(src): continue
        n = preview_pdf(src, pid, 720)
        manifest.insert({'pdf-resume': 0, 'pdf-detail': 1, 'pdf-letter': 2}[pid], {'id': pid, 'kind': 'pdf', 'name': name, 'desc': desc, 'pages': n,
            'file': f'/files/{f}', 'fileName': f'{person["name"]}_{name.replace(" PDF", "").replace(" · ", "_").replace(" ", "")}.pdf', 'pdf': f'/files/{f}'})
    json.dump(manifest, open(os.path.join(ROOT, 'src', 'data', 'docs.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for m in manifest: m['dir'] = PREV_DIRS['slides' if m['kind'] == 'slides' else 'docs']
    json.dump(manifest, open(os.path.join(ROOT, 'src', 'data', 'docs.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for m in manifest: print(m['id'], m['pages'], '쪽', m['dir'])

if __name__ == '__main__':
    main()
