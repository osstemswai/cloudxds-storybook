# Icon

Cloud X 아이콘 **487개**(세트 246). 디자인시스템 파일이 아니라 **별도 라이브러리** OnePlatform-Icon(구 poc-Icon, `iQOmpWb3Ze2M1pzfa8bvkG`) 페이지 `icon`(`2806:36607`)에서 뽑았습니다. 2026-09-23 첫 추출, **2026-10-23 재추출**(아래 「2026-10-23 재추출」 절).

| 카테고리 | 개수 |
|---|---|
| `00_arrow` | 66 |
| `00_edit` | 62 |
| `00_general` | 314 |
| `00_modal` | 10 |
| `00_window` | 4 |
| `01_pms` | 8 |
| `01_pms-lnb` | 23 |

## 계약

**모든 아이콘은 `viewBox="0 0 20 20"`이고 그림이 그 안에 여백을 두고 들어 있습니다.** 쓰는 쪽은 박스 크기만 정합니다.

```html
<svg class="icon" viewBox="0 0 20 20"><use href="Icon/sprite.svg#i-00_general-search"/></svg>
```

```css
.icon { width: var(--number-icon-md); height: var(--number-icon-md); }
```

- **스프라이트를 HTML에 인라인할 때 `display:none`으로 숨기지 않습니다.** Chrome이 그 안의 `<mask>`·`<clipPath>` 참조를 버려 excel·pin·highlighter-fill이 덩어리로 나옵니다(2026-10-23). `sprite.svg` 루트는 `width="0" height="0" style="position:absolute;overflow:hidden"`으로 돼 있으니 그대로 둡니다.
- **크기는 아이콘 토큰으로 줍니다**: `icon/sm`(16) · `icon/md`(20) · `icon/lg`(24). 그림을 직접 재서 넣지 않습니다.
- **`Fill=off`가 기본, `Fill=on`이 `-fill`입니다.** `search.svg`가 선, `search-fill.svg`가 면입니다.
- **Button `leadingIconSwap`이나 Input `trailingIconSwap`에 넣을 때는 `Fill=off` 변형을 지정합니다.** 세트의 기본 변형이 `Fill=on`입니다.
- **컴포넌트 내부 표식은 여기 없습니다.** 체크박스의 체크, 라디오의 점, 텍스트에어리어 손잡이는 라이브러리 아이콘이 아니라 컴포넌트 기하에 맞춰 그린 그림입니다 → [`tools/build/icons.json`](../tools/icons.json)의 `mark-*`.

### 색 — 잉크만 `currentColor`다

**쓰는 쪽은 `color:`로 색을 줍니다.** svg에 `fill:`을 주면 경로에 박힌 `fill="currentColor"`가 우선해 토큰이 안 먹고 글자색을 물려받습니다(2026-09-28까지 Input·Search·Select·GNB·Menu·ReservationCell이 그렇게 되어 있었습니다).

**색을 통째로 `currentColor`로 밀면 안 됩니다.** 라이브러리 아이콘의 절반(451개 중 221개)이 **2색**입니다. 한 색은 잉크, 다른 한 색은 안쪽을 파낸 흰 조각입니다. 흰 조각까지 `currentColor`로 바꾸면 파낸 자리가 메워져 **검은 덩어리가 됩니다.** 2026-09-23에 그렇게 한 번 깨뜨렸습니다.

| 원본 색 | 처리 | 이유 |
|---|---|---|
| `#1D1D1D` · `#565656` · `black` (중립 잉크) | → `currentColor` | 소비자가 색을 정합니다 |
| `white` (212회) | **그대로** | 아이콘 안쪽을 파낸 조각입니다 |
| 그 밖의 색 | **그대로** | 의미가 있습니다: modal 피드백 5색, 형광펜 `#9B6400`, `data=false` `#BCBCBC` |

`white`가 불투명이라 **어두운 면 위에서는 파낸 자리가 흰색으로 남습니다.** Figma도 같습니다. 어두운 배경에 올릴 때는 선(`Fill=off`) 버전을 씁니다.

### 비율

배치는 Figma가 준 inset 그대로 `preserveAspectRatio="none"`으로 넣습니다. 다만 **상자와 글리프의 비율이 5% 넘게 어긋나면 균일 축소**(`xMidYMid meet`)로 바꿉니다. inset을 못 잡은 노드에서 8폭 글리프가 20으로 늘어나 2.5배 찌그러진 적이 있습니다(11개 해당).

## 파일 구성

| | |
|---|---|
| `Icon/svg/<카테고리>/<이름>.svg` | 낱개 487개. 20 박스로 정규화돼 있고, 안의 id에는 `<카테고리>-<이름>-<겹>-` 접두사가 붙습니다(한 문서에 모아도 참조가 안 섞이게) |
| `Icon/sprite.svg` | `<symbol id="i-<카테고리>-<이름>">` 묶음. 778KB |
| `Icon/raw/` | **Figma 원본 SVG 492장(노드 489) + `_meta.json`** (+ `_overrides.json`: 코드젠이 제대로 못 주는 노드를 Plugin API `exportAsync`로 받아 둔 것 43개(`select` 2 · `01_pms-lnb` 23 · `01_pms` 8 · `00_edit` 두 번째 pencil·pencil-thin·pen 세트 6 · `overflow_indicator` 2 · `plane` 2). 파일명 `<노드>_x.svg`. **코드젠보다 우선**이고 그 노드의 코드젠 자산은 받지 않습니다) |
| `Icon/svg/_index.json` | 목록 · 노드 키→파일 대응(`files`) · 추출 보고서. `normalize-icons.py`가 내보낸 폴더 옆에 씁니다 |
| `Icon/_sets.json` | **Figma 캔버스 배치 순서의 세트 목록.** 스토리북과 cloudx-icons 갤러리가 이 순서로 묶어 보여 줍니다. `build-sets.py`가 `raw/page-meta.xml`(행→x)에서 만듭니다 |
| `Icon/_ink.json` | 아이콘마다 그림이 실제로 차지하는 크기(20 박스 기준). 449개를 렌더해서 쟀습니다 |
| `Icon/raw/page-meta.xml` | 페이지 메타데이터 원본. 세트 순서·좌표의 출처입니다 |

스토리북 **Icon** 페이지에서 이름·키워드로 검색합니다. 낱개는 SVG·PNG(80px)로, 묶음은 zip으로 받을 수 있습니다(전체·카테고리·검색 결과). 파일은 페이지 안 스프라이트에서 만들고 그림은 `Icon/svg/`와 같습니다.

## 다시 만들 때

정규화만 다시 하면 **Figma가 필요 없습니다.**

```sh
python3 tools/build/normalize-icons.py        # Icon/raw/ → Icon/svg/ (+ _index.json)
python3 tools/build/build-sets.py             # raw/page-meta.xml → _sets.json
python3 tools/build/build-sprite.py           # → sprite.svg
python3 tools/check/measure-icons.py          # → _ink.json (Chrome)
python3 tools/build/build-storybook.py > storybook.html
```

Figma에서 새로 뽑을 때(2026-10-23 절차, claude.ai Figma 커넥터 = 원격 MCP. 파일 키로 읽으므로 활성 탭이 필요 없습니다. 로컬 MCP를 쓰면 활성 탭을 OnePlatform-Icon으로 둡니다):

1. `get_metadata` `2806:36607` → `<dc 폴더>/icons_meta.xml`. 같은 내용을 `Icon/raw/page-meta.xml`에도 둡니다(세트 순서의 출처)
2. 카테고리 프레임(`00_edit` 6145:1736 · `00_window` 6145:1722 · `00_modal` 6145:1723 · `00_general` 6145:1725 · `00_arrow` 6145:1729 · `01_pms` 6308:42 · `01_pms-lnb` 6434:1581)마다 `get_design_context`에 **`forceCode: true`** → `dc_cat_<이름>.txt`
   (빼면 코드 대신 메타데이터가 와서 자산 URL이 안 나옵니다. `excludeScreenshot: true`로 둬도 됩니다)
3. `python3 tools/import/extract-icons.py <dc 폴더>`: 노드 id로 이름을 조인하고 원본을 `raw/`에 받습니다. 자산 URL은 로컬(`localhost:3845/assets/…`)·원격(`${assetPathPrefix}/….svg`) 둘 다 읽고, **User-Agent 없이 받으면 figma.com이 202·빈 본문을 주므로** 스크립트가 UA를 붙입니다
4. 위의 정규화 명령 다섯 줄

코드젠이 네 가지 형태를 씁니다: 삼항 `src={cond ? A : B}`, 조건부 블록 `{fill && <img>}`, 두 변형이 같으면 이미지 하나, 조건이 인라인 부정(`!fill ?`)인 경우. 추출기가 넷 다 받습니다.

## 크기 — 프레임은 전부 20, 그 안의 그림이 갈립니다

Figma의 심볼 프레임은 **전부 20×20**이고 우리 SVG도 `viewBox="0 0 20 20"`입니다. `favorite` 세트를 Figma 스크린샷과 나란히 놓고 확인했습니다. 위치·비율이 같습니다.

달라 보이는 것은 **프레임 안에 그린 그림의 크기**입니다. 449개를 렌더해 잉크 범위를 픽셀로 쟀습니다(`Icon/_ink.json`, `tools/check/measure-icons.py`).

| 그림 크기 | 세트 |
|---|---|
| **14px** | **121** |
| **16px** | **56** |
| 12px | 17 |
| 15px | 11 |
| 18px | 9 |
| 7px | 4 |
| 그 밖(0·6·10·13·17·19·20) | 13 |

**표준이 둘입니다.** 14px(여백 3)과 16px(여백 2)입니다. 나란히 놓으면 16px 쪽이 커 보입니다.

작게 그려진 것 중 일부는 **의도한 크기입니다**: `caret-*` 7px(작은 삼각형), `overflow_indicator` 6px, `handle` 12px(점 세 개). `00_modal` 피드백 5종의 18~19px도 원형이라 크게 그린 것이고 그 안에서는 일관됩니다.

### 같은 뜻인데 크기가 다른 자리

**`up` · `down` · `left` · `right`가 12px인데 `arrow-left` · `arrow-right`는 14px입니다.** 둘 다 화살표입니다.

### 세트 안에서 선·면 크기가 다른 것 — 1세트

`00_general/pin`뿐입니다(선 8.8×13 · 면 14×14). pin도 라이브러리 문제가 아니라 **익스포트가 깨진 것**입니다(아래).

> 2026-09-23에 한때 10세트가 어긋난 것으로 보고했는데 **그건 추출 버그였습니다.** 코드젠이 분기마다 다른 배치를 쓰는데 앞 분기의 값을 주워 왔습니다. 고친 뒤 1세트만 남았습니다.

스토리북 Icon 페이지에서 **"그림 크기가 표준(14·16px)과 다른 세트만"**을 켜면 표준 밖 세트가 그림 크기와 함께 나옵니다.

## 2026-10-23 재추출

파일 이름이 poc-Icon → **OnePlatform-Icon**으로 바뀌었고(키 동일), 10-21에 `01_pms`에 생긴 `tooth-arrow`·`tooth-check`를 계기로 claude.ai Figma 커넥터(원격 MCP)로 7개 카테고리를 전부 다시 뽑았습니다. 449 → **487개**.

| 변화 | 내용 |
|---|---|
| 새 세트 11 (아이콘 22) + select 복구 2 | `00_edit` textarea · flip_horizontal · flip_vertical / `00_general` paste · pin-off · check-circle-off / `00_arrow` double-down-off · double-up-off / `01_pms` tooth-arrow · tooth-check / `01_pms-lnb` onechart(개명). `00_edit/select`는 Plugin API 익스포트로 처음 들어옴 |
| 개명 3 | `check_circle`→`check-circle`(Figma 세트 이름 변경) · `copy-state-selected`→`copy`(변형 축 `State=Selected`→`Fill=off`) · `Group-5138598`→`onechart`. **옛 id를 쓰던 곳은 바꿔야 합니다** |
| 그림이 바뀐 기존 아이콘 | path 데이터가 달라진 49개를 이전과 나란히 렌더해 비교했습니다. 눈에 보이는 차이는 깨졌던 `pin`·`excel`·`highlighter-fill`이 제대로 나온 것뿐입니다 |
| 코드젠으로 못 받은 것 → Plugin API | `00_edit/select` 2(PNG) + **`01_pms-lnb` 23 전부**(다축 변형 `varient·other·data`를 코드젠이 3~7분기 삼항으로 내보내 추출기가 못 읽고, memo·medical-alert의 숫자는 라이브 텍스트라 자산에 없음). `exportAsync({format:'SVG', svgOutlineText:true})`로 받아 `raw/_overrides.json`에 등록했습니다. 24×24 원본을 20 박스에 축소했고(그림 17px) 글자는 윤곽선화했습니다. 스토리북 01_pms-lnb가 5 → 23개 |
| Figma 쪽 정리(10-23) | 사용자가 `medical-alert` 중복 세트(6608:695) 삭제. `double-up`(6491:69, 라벨 Double-up-off) → `double-up-off` 개명. `select` 벡터 flatten(그래도 PNG → exportAsync로 대체) |
| Figma 렌더 전수 대조(10-23) | 사용자 지적(`plane`이 흐림)을 계기로 카테고리 프레임 7개를 `get_screenshot`으로 받아 **487개 전부**를 우리 렌더와 1:1로 대조(픽셀 상관·잉크량, 메타 y값이 20px 어긋난 세트는 ±20 탐색). 중앙값 0.997. 어긋난 14개: `plane` 2(아래 반투명 절), `00_edit` 두 번째 pencil·pencil-thin·pen 세트 6(코드젠 배치 해석이 실제보다 큼), `overflow_indicator` 2(위치), `01_pms` medication·note·lab-case(배치·뒤집힘 보정) → 전부 `exportAsync` 원본으로 교체하고 `01_pms`는 8개 모두 통일, normalize의 FLIP_Y 보정 삭제. 재대조 후 전부 0.96 이상, `monitor_setting`만 1px 정렬 차이(0.85) |
| 정규화 변경 | ① 원격 익스포트의 `<use xlink:href>`에 `xmlns:xlink` 선언이 없어 XML로 깨지므로 SVG2 `href`로 바꿉니다 ② 익스포트가 아이콘마다 같은 id(`clip0_0_1330` 등)를 써서 스프라이트에서 참조가 섞이므로 id에 `<카테고리>-<이름>-<겹>-` 접두사를 붙입니다 ③ `_index.json`에 노드 키→파일 대응(`files`)을 남기고 `build-sets.py`가 그것으로 `_sets.json`을 만듭니다 |

## 정리가 필요한 것

### 이름이 같은데 그림이 다른 것 — 20쌍

뒤에 오는 것에 `-2`를 붙여 두었습니다. **이름만 같고 실제로 다른 아이콘이라** 제대로 된 이름이 필요합니다. (10-23 재추출에서 `00_arrow/double-up` 세트가 하나 더 나왔는데 그림에 슬래시가 있는 off 버전이라 Figma 세트 6491:69를 `double-up-off`로 개명해 해소했습니다.)

**화살표 8건은 답이 분명합니다. `-2`가 전부 원형 테두리 안에 든 버전입니다.**

| 지금 | 제안 |
|---|---|
| `00_arrow/up-2` · `up-fill-2` | `up_circle` · `up_circle-fill` |
| `00_arrow/down-2` · `down-fill-2` | `down_circle` · `down_circle-fill` |
| `00_arrow/left-2` · `left-fill-2` | `left_circle` · `left_circle-fill` |
| `00_arrow/right-2` · `right-fill-2` | `right_circle` · `right_circle-fill` |

이 라이브러리에 이미 `add_circle` · `check_circle` · `info_circle` · `alert_circle` · `help_circle` · `delete_circle`이 있어서, 제안한 이름도 같은 규칙을 따릅니다.

나머지 12건(`pen-2` · `pencil-2` · `pencil-thin-2` · `highlighter-2` · `more_vert-2` · `thickness-2` · `alphabet_S-2`)은 눈으로 보고 정해야 합니다. **`alphabet_S-2`는 그림이 완전히 같으니 지우면 됩니다.**

### Figma Dev Mode 익스포트가 깨지는 아이콘 — 2026-10-23 재추출 뒤 3개

9-23에는 `highlighter`·`highlighter-fill`·`empty_state` 계열이 **빈 `<g>`**, `pin`(선)·`excel`(선·면)이 **면적 0 조각**으로 나왔습니다. **10-23 원격 MCP 재추출에서는 `highlighter-fill`·`pin`·`excel`이 정상으로 나왔습니다**(스트로크를 `<use>`+`<mask>`로 내보냄). `00_edit/select`는 벡터를 flatten해도 코드젠이 **PNG**로만 내보내서, Plugin API `exportAsync({format:'SVG'})`로 받은 원본을 `raw/_overrides.json`으로 합쳤습니다(두 변형의 그림이 같습니다). 아직 깨지는 것은 `00_general/empty_state`·`empty_state-fill`뿐인데, 이건 익스포트 문제가 아니라 **Figma에서도 빈 벡터**(채움·선 없는 사각 경로 4변)라 그릴 것이 없습니다. 디자인이 필요합니다. 첫 세트 `highlighter`(2853:864·873)는 여전히 비어 있어 두 번째 세트(2853:1135·3489:12610)가 `highlighter` 이름을 씁니다.

**Figma 화면에는 멀쩡히 그려집니다.** 익스포트만 실패합니다. **Figma에서 해당 벡터를 Outline Stroke / Flatten 하면 해결됩니다.**

### 반투명 부분이 있는 것 — 12개 (의도)

`axial_clipping` · `coronal_clipping` · `sagittal_clipping` · `slice_interval` · `two_view-open` · `two_view-close`(각 선·면)와 `thickness-2`·`thickness-fill-2`에 `opacity="0.5"`(또는 0.01)가 들어 있습니다. 10-23에 Figma 렌더와 픽셀 대조해 **Figma에서도 똑같이 반투명**임을 확인했습니다. 클리핑 평면·슬라이스를 나타내는 반투명이라, 흐리게 보이는 게 맞습니다.

`plane`·`plane-fill`은 달랐습니다. Figma에 같은 모양의 벡터가 두 겹(위 100% · 아래 20%)이라 화면은 진한데 코드젠은 20%짜리만 내보냈습니다. 10-23에 20% 벡터(6142:2104 · 6142:2107)를 지우고, 남은 벡터가 PNG로 나와 `exportAsync` 원본으로 받았습니다.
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

`currentColor`가 없어 **글자색을 따라가지 않습니다.** modal 5종은 피드백 의미색이라 맞을 수 있지만, 그 색들이 토큰이 아니라 팔레트 생값(`#02804C` 등)입니다. 토큰에 묶을지 결정 필요.

### 코드젠에 안 나온 것 — 2026-10-23 해소

`00_edit/select`(2)와 `01_pms-lnb` 다축 변형은 코드젠으로는 못 받습니다. 둘 다 Plugin API `exportAsync`로 받아 `raw/_overrides.json`에 두었고 추출 때 합쳐집니다(위 「2026-10-23 재추출」 표). `01_pms-lnb`는 `varient` · `data` · `other` 다축 변형이라 아이콘이라기보다 **컴포넌트 상태**(LNB 환자 배지)에 가깝고 원본이 24×24입니다. 20 박스에 축소해 넣었으니 LNB 안에서 실제 크기는 LNB.md를 따릅니다. 숫자(3·0)는 Figma 샘플 텍스트가 윤곽선으로 들어간 것입니다.

### 변형 순서가 세트마다 다릅니다

Figma 안에서 **210세트는 `Fill=on`이 앞, 3세트는 `Fill=off`가 앞**입니다. 스토리북은 파일명 규칙(`search.svg`=off가 기본, `search-fill.svg`=on)에 맞춰 **선 → 면**으로 통일해 보여 줍니다. Figma에서도 맞추면 눈으로 훑을 때 헷갈리지 않습니다.

### 축 이름이 제각각입니다

`Fill=off|on`이 표준인데 소문자 `fill`(29세트) · `Property 1=fill|stroke`(2세트) · **`varient` 오타**(`01_pms-lnb`)가 섞여 있습니다. 추출기는 대소문자를 가리지 않지만 Figma에서 정리하면 이름이 깔끔해집니다.
