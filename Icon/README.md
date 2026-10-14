# Icon

Cloud X 아이콘 **449개**. 디자인시스템 파일이 아니라 **별도 라이브러리** poc-Icon(`iQOmpWb3Ze2M1pzfa8bvkG`) 페이지 `icon`(`2806:36607`)에서 뽑았습니다. 2026-09-23 추출.

| 카테고리 | 개수 |
|---|---|
| `00_arrow` | 62 |
| `00_edit` | 54 |
| `00_general` | 308 |
| `00_modal` | 10 |
| `00_window` | 4 |
| `01_pms` | 6 |
| `01_pms-lnb` | 5 |

## 계약

**모든 아이콘은 `viewBox="0 0 20 20"`이고 그림이 그 안에 여백을 두고 들어 있습니다.** 쓰는 쪽은 박스 크기만 정합니다.

```html
<svg class="icon" viewBox="0 0 20 20"><use href="Icon/sprite.svg#i-00_general-search"/></svg>
```

```css
.icon { width: var(--number-icon-md); height: var(--number-icon-md); }
```

- **크기는 아이콘 토큰으로 준다** — `icon/sm`(16) · `icon/md`(20) · `icon/lg`(24). 그림을 직접 재서 넣지 않늡니다.
- **`Fill=off`가 기본, `Fill=on`이 `-fill`입니다.** `search.svg`가 선, `search-fill.svg`가 면입니다.
- **컴포넌트 내부 표식은 여기 없습니다.** 체크박스의 체크, 라디오의 점, 텍스트에어리어 손잡이는 라이브러리 아이콘이 아니라 컴포넌트 기하에 맞춰 그린 그림입니다 → [`tools/icons.json`](../tools/icons.json)의 `mark-*`.

### 색 — 잉크만 `currentColor`다

**쓰는 쪽은 `color:`로 색을 준다.** svg에 `fill:`을 주면 경로에 박힌 `fill="currentColor"`가 우선해 토큰이 안 먹고 글자색을 물려받는다(2026-09-28까지 Input·Search·Select·GNB·Menu·ReservationCell이 그렇게 되어 있었다).

**색을 통째로 `currentColor`로 밀면 안 됩니다.** 라이브러리 아이콘의 절반(451개 중 221개)이 **2색**입니다 — 잉크 + 안쪽을 파낸 흰 조각. 흰 조각까지 `currentColor`로 바꾸면 파낸 자리가 메워져 **검은 덩어리가 됩니다.** 2026-09-23에 그렇게 한 번 깨뜨렸습니다.

| 원본 색 | 처리 | 이유 |
|---|---|---|
| `#1D1D1D` · `#565656` · `black` (중립 잉크) | → `currentColor` | 소비자가 색을 정합니다 |
| `white` (212회) | **그대로** | 아이콘 안쪽을 파낸 조각입니다 |
| 그 밖의 색 | **그대로** | 의미가 있습니다 — modal 피드백 5색, 형광펜 `#9B6400`, `data=false` `#BCBCBC` |

`white`가 불투명이라 **어두운 면 위에서는 파낸 자리가 흰색으로 남늡니다.** Figma도 같습니다. 어두운 배경에 올릴 때는 선(`Fill=off`) 버전을 씁니다.

### 비율

배치는 Figma가 준 inset 그대로 `preserveAspectRatio="none"`으로 넣늡니다. 다만 **상자와 글리프의 비율이 5% 넘게 어긋나면 균일 축소**(`xMidYMid meet`)로 떨어뜨립니다 — inset을 못 잡은 노드에서 8폭 글리프가 20으로 늘어나 2.5배 찌그러진 적이 있다(11개 해당).

## 파일 구성

| | |
|---|---|
| `Icon/svg/<카테고리>/<이름>.svg` | 낱개 449개. 20 박스로 정규화돼 있습니다 |
| `Icon/sprite.svg` | `<symbol id="i-<카테고리>-<이름>">` 묶음. 549KB |
| `Icon/raw/` | **Figma 원본 SVG 451개 + `_meta.json`.** 자산 URL은 세션마다 해시가 바뀌어 다시 못 받늡니다 — 원본을 두면 Figma 없이 다시 정규화할 수 있습니다 |
| `Icon/svg/_index.json` | 목록과 추출 보고서. `normalize-icons.py`가 내보낸 폴더 옆에 쓴다 |
| `Icon/_sets.json` | **Figma 캔버스 배치 순서의 세트 목록.** 스토리북이 이 순서로 묶어 보여 줍니다 |
| `Icon/_ink.json` | 아이콘마다 그림이 실제로 차지하는 크기(20 박스 기준). 449개를 렌더해서 쟀습니다 |
| `Icon/raw/page-meta.xml` | 페이지 메타데이터 원본. 세트 순서·좌표의 출처다 |

스토리북 맨 위 **Icon** 절에서 이름으로 검색할 수 있습니다.

## 다시 만들 때

정규화만 다시 하면 **Figma가 필요 없습니다.**

```sh
python3 tools/normalize-icons.py <출력폴더>   # Icon/raw/ 를 읽는다
python3 tools/build-sprite.py
```

Figma에서 새로 뽑아야 하면 **활성 탭을 poc-Icon으로** 둔다(로컬 MCP는 활성 탭만 읽늡니다).

1. `get_metadata` `2806:36607` → `icons_meta.xml`
2. 카테고리 프레임마다 `get_design_context`에 **`forceCode: true`** → `dc_cat_<이름>.txt`
   (빼면 코드 대신 메타데이터가 와서 자산 URL이 안 나옵니다)
3. `python3 tools/extract-icons.py` — 노드 id로 이름을 조인하고 원본을 `raw/`에 받늡니다
4. `python3 tools/normalize-icons.py` → `python3 tools/build-sprite.py`

코드젠이 네 가지 형태를 씁니다 — 삼항 `src={cond ? A : B}`, 조건부 블록 `{fill && <img>}`, 두 변형이 같으면 이미지 하나, 조건이 인라인 부정(`!fill ?`)인 경우. 추출기가 넷 다 받늡니다.

## 크기 — 프레임은 전부 20, 그 안의 그림이 갈립니다

Figma의 심볼 프레임은 **전부 20×20**이고 우리 SVG도 `viewBox="0 0 20 20"`입니다. `favorite` 세트를 Figma 스크린샷과 나란히 놓고 확인했습니다 — 위치·비율이 같습니다.

달라 보이는 것은 **프레임 안에 그린 그림의 크기**다. 449개를 렌더해 잉크 범위를 픽셀로 쟀다(`Icon/_ink.json`, `tools/measure-icons.py`).

| 그림 크기 | 세트 |
|---|---|
| **14px** | **121** |
| **16px** | **56** |
| 12px | 17 |
| 15px | 11 |
| 18px | 9 |
| 7px | 4 |
| 그 밖(0·6·10·13·17·19·20) | 13 |

**표준이 둘이다** — 14px(여백 3)과 16px(여백 2). 나란히 놓으면 16px 쪽이 커 보입니다.

작게 그려진 것 중 일부는 **의도가 맞다** — `caret-*` 7px(작은 삼각형), `overflow_indicator` 6px, `handle` 12px(점 세 개). `00_modal` 피드백 5종의 18~19px도 원형이라 크게 그린 것이고 그 안에서는 일관됩니다.

### 같은 뜻인데 크기가 다른 자리

**`up` · `down` · `left` · `right`가 12px인데 `arrow-left` · `arrow-right`는 14px입니다.** 둘 다 화살표다.

### 세트 안에서 선·면 크기가 다른 것 — 1세트

`00_general/pin`뿐이다(선 8.8×13 · 면 14×14). 그것도 라이브러리 문제가 아니라 **익스포트가 깨진 것**이다(아래).

> 2026-09-23에 한때 10세트가 어긋난 것으로 보고했는데 **그건 추출 버그였습니다.** 코드젠이 분기마다 다른 배치를 쓰는데 앞 분기의 값을 주워 왔습니다. 고친 뒤 1세트만 남았습니다.

스토리북 Icon 절에서 **"그림 크기가 어긋난 세트만"**을 켜면 표준(14·16) 밖 세트가 바로 나옵니다.

## 정리가 필요한 것

### 이름이 같은데 그림이 다른 것 — 20쌍

뒤에 오는 것에 `-2`를 붙여 두었습니다. **이름만 같고 실제로 다른 아이콘이라** 제대로 된 이름이 필요하다.

**화살표 8건은 답이 분명하다 — `-2`가 전부 원형 테두리 안에 든 버전입니다.**

| 지금 | 제안 |
|---|---|
| `00_arrow/up-2` · `up-fill-2` | `up_circle` · `up_circle-fill` |
| `00_arrow/down-2` · `down-fill-2` | `down_circle` · `down_circle-fill` |
| `00_arrow/left-2` · `left-fill-2` | `left_circle` · `left_circle-fill` |
| `00_arrow/right-2` · `right-fill-2` | `right_circle` · `right_circle-fill` |

이 라이브러리에 이미 `add_circle` · `check_circle` · `info_circle` · `alert_circle` · `help_circle` · `delete_circle`이 있어서 같은 규칙에 맞늡니다.

나머지 12건(`pen-2` · `pencil-2` · `pencil-thin-2` · `highlighter-2` · `more_vert-2` · `thickness-2` · `alphabet_S-2`)은 눈으로 보고 정해야 합니다. **`alphabet_S-2`는 그림이 완전히 같으니 지우면 됩니다.**

### Figma Dev Mode 익스포트가 깨지는 아이콘 — 4개

`00_edit/highlighter` · `highlighter-fill` · `00_general/empty_state` 계열은 **빈 `<g>`**가 나오고, `00_general/pin`(선)과 `00_general/excel`(선·면)은 **면적 0에 가까운 조각들**이 나옵니다.

**Figma 화면에는 멀쩡히 그려진다** — 스크린샷으로 확인했습니다. 익스포트만 실패합니다. 노드 단위로 다시 뽑아도 같은 결과다. 윤곽선화(outline)되지 않은 스트로크나 불리언 연산을 Dev Mode가 평탄화하지 못하는 것으로 보입니다.

**Figma에서 해당 벡터를 Outline Stroke / Flatten 하면 해결됩니다.** `highlighter`는 `-2` 버전이 정상이라 원본을 지우고 승격해도 됩니다.

### 원본에 투명도가 박혀 있는 것 — 13개

- `00_general/axial_clipping-fill`
- `00_general/axial_clipping`
- `00_general/coronal_clipping-fill`
- `00_general/coronal_clipping`
- `00_general/plane-fill`
- `00_general/plane`
- `00_general/sagittal_clipping-fill`
- `00_general/sagittal_clipping`
- `00_general/slice_interval-fill`
- `00_general/two_view-close-fill`
- `00_general/two_view-close`
- `00_general/two_view-open-fill`
- `00_general/two_view-open`

`opacity="0.2"`가 그림에 들어 있어 **흐리게 보입니다.** 의도인지(비활성 표현) 실수인지 확인 필요.

### 색이 고정된 것 — 18개

- `00_edit/Edit-colorpalette`
- `00_general/empty_state-fill`
- `00_general/empty_state`
- `00_modal/alert-fill`
- `00_modal/alert`
- `00_modal/check-fill`
- `00_modal/check`
- `00_modal/info-fill`
- `00_modal/info`
- `00_modal/question-fill`
- `00_modal/question`
- `00_modal/warning-fill`
- `00_modal/warning`
- `01_pms-lnb/Group-5138598`
- `01_pms-lnb/memo-data-false`
- `01_pms-lnb/memo-data-true`
- `01_pms-lnb/scaler-data-false`
- `01_pms-lnb/scaler-data-true`

`currentColor`가 없어 **글자색을 따라가지 않늡니다.** modal 5종은 피드백 의미색이라 맞을 수 있지만, 그 색들이 토큰이 아니라 팔레트 생값(`#02804C` 등)입니다. 토큰에 묶을지 결정 필요.

### 코드젠에 안 나온 것 — 20개

`00_edit/select`(2)와 `01_pms-lnb` 18개(`medical-alert` · `identification` · `denture` · `implant`).

`01_pms-lnb`는 `varient` · `data` · `other` 다축 변형이라 아이콘이라기보다 **컴포넌트 상태**에 가깝다. 일반 아이콘 세트에 넣지 않는 편이 맞아 보입니다.

### 변형 순서가 세트마다 다릅니다

Figma 안에서 **210세트는 `Fill=on`이 앞, 3세트는 `Fill=off`가 앞**입니다. 스토리북은 파일명 규칙(`search.svg`=off가 기본, `search-fill.svg`=on)에 맞춰 **선 → 면**으로 통일해 보여 줍니다. Figma에서도 맞추면 눈으로 훑을 때 헷갈리지 않늡니다.

### 축 이름이 제각각입니다

`Fill=off|on`이 표준인데 소문자 `fill`(29세트) · `Property 1=fill|stroke`(2세트) · **`varient` 오타**(`01_pms-lnb`)가 섞여 있습니다. 추출기는 대소문자를 가리지 않지만 Figma에서 정리하면 이름이 깔끔해집니다.
