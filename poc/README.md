# 엔진 연동 확인 페이지 (v1.3 화면 구조)

냥도사 **운영 엔진**(`m-vanta/nyang-saju` @ `d35cf24`)을 v1.3 결과 화면 구조에 연결한 내부 검증용 페이지입니다.
`main` 의 1.3 판(`/index.html`)은 **건드리지 않았습니다.** 이 폴더는 별도 작업 브랜치 `verify/engine-v13-connection` 에만 있습니다.

- 보는 곳(로컬): 저장소 루트에서 `python3 -m http.server` → `/poc/`
- 화면 폭: 320 / 360 / 390 / 430 (1.3 판과 같은 `preview.css` 사용)

## 무엇을 연결했나

```
출생 정보(폼) → NyangDomain.chart()            네 기둥·십성·지장간·12운성·대운·오행
              → NyangRules.core()              Finding[](판정 단위)
              → NyangRender.build*()           문장 선택 + 근거 칩 + 유료 문장
              → 이 페이지의 DOM                v1.3 여덟 장 구조에 그대로 삽입
```

| 장 | 채우는 데이터 | 근거 표시 |
|---|---|---|
| ① 팔자 고양이 | `buildFree()` 의 `name·core·def·facts·tags` | 문장 `FREE.DEF` / 판정 `DAY.MASTER.*` |
| ② 천기팩폭 | `buildFree().bomb` (hook + punch 선택) | 문장 `FREE.BOMB.*` / 판정 id |
| ③ 대표 성향 3 | `buildFree().traits[]` (label·text·basis·refs) | 문장 id + 판정 id |
| ④ 결과 카드 | 위 값 그대로 (이름·제목·팩폭·꼬리표·오행 막대) | — |
| ⑤ 명식·오행 | `chart.pillars/counts/share/weighted/dist` | 엔진 규약 `natal/2.3` |
| ⑥ 운세 맛보기 | `NyangPeriod.period()` + `buildThemes()` | `FLOW-01~06` |
| ⑦ 유료 상세 | `buildPaidTraits()` · `buildPatterns()` · `buildThemes()` · 2027 세운 | 문장 id + 판정 id |
| ⑧ 인연 궤도 | `NyangPeriod.compatibility()` (상대 명식 입력 시) | 일간·일지 근거 |

## 엔진이 만들지 못해 비워 둔 것

새로 창작하지 않고 화면에 **미구현**으로 표시했습니다.

| 항목 | 왜 비었나 |
|---|---|
| 질문에 대한 답(자리를 옮겨도 될까) | 질문 입력과 영역별 판단 단계가 코드에 없음 |
| 사람들이 보는 나의 시선 | 년주(궁위) 해석 규칙이 없음 |
| 곁에 둘 기운 / 피할 기운 | 한 사람 명식으로 희기(희신·기신)를 정하는 판단이 없음 |
| 연애·재물·직업의 개인별 사연 | 십성 묶음(5) × 일간 관계(5) × 일간(10) 조합 문장만 있음 |

## 파일

| 경로 | 내용 |
|---|---|
| `index.html` | v1.3 여덟 장 구조 + 입력 폼(이 페이지 전용 `<style>` 몇 줄) |
| `poc.js` | 엔진 실행 · 렌더 · 카드 캔버스 · 시연 모달 |
| `engine/*.js` | `nyang-saju` @ `d35cf24` 에서 **그대로 복사**한 엔진·규칙·문장 카탈로그 |

복사한 파일: `vendor/manseryeok.js`(MIT, 라이선스 동봉), `src/domain/{tables,chart,analysis,period}.js`,
`src/rules/findings.js`, `copy.js`, `src/content/{free,paid,paid-strings}.js`, `src/render/select.js`.
엔진 로직은 한 줄도 고치지 않았습니다.

## 하지 않은 것

- `main` 의 1.3 판 교체·수정, 운영 서비스(`nyang-saju`) 변경, 결제 연동
- 비공개 저장소(`m-vanta/myoyeon`)의 연구 문서·원고·평가 결과 반입
- 엔진에 없는 해석 문장의 창작
