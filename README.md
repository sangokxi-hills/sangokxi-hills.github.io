# sangokxi-hills.github.io

산곡역 자이 힐스테이트 하늘채 분양 안내 페이지 (GitHub Pages 사용자 사이트)

- 큰글씨판(어르신·모바일 가독성): https://sangokxi-hills.github.io/sangokxi-plus/
- 기본판: https://sangokxi-hills.github.io/sangokxi/
- 짧은 주소(큰글씨판이 바로 열림): https://sangokxi-hills.github.io/
- 통합 링크 허브(인스타그램·블로그 프로필 링크용): https://sangokxi-hills.github.io/link/
- 광고 전용 랜딩(메타 광고 착지 페이지): https://sangokxi-hills.github.io/ad/
- 분양문의 1800-8919

## 구성
| 경로 | 내용 |
|---|---|
| `sangokxi-plus/index.html` | 큰글씨판 (원본: `sangokxi-info/sangokxi-plus`) |
| `sangokxi/index.html` | 기본판 (원본: `sangokxi-info/sangokxi`) |
| `index.html` | 루트 = 큰글씨판 본문 (짧은 주소로 접속하면 큰글씨판이 바로 표시) |
| `link/index.html` | 통합 링크 허브 — 방문예약·카카오톡 상담·전화·블로그를 한 화면에 (인스타·블로그 유입용) |
| `ad/index.html` | 광고 전용 원페이지 랜딩 — 가치→라이프→조건→방문예약, 상·하단 고정 CTA (검색 비노출 noindex) |
| `ad/img/*.webp`, `ad/img/og.jpg` | 랜딩용 최적화 이미지(공식 조감도·감성보드 WebP) |
| `assets/img/community/*.webp` | B1F 커뮤니티 8종(피트니스·사우나·GX룸·골프연습장·스크린골프·독서실·게스트하우스·카페라운지) **연출 이미지** — 800/1600px 16:10 WebP 2종, 카드에 `srcset`으로 연결. 실제 시설 사진이 아니므로 카드·섹션에 연출 안내 문구를 함께 노출 |
| `og-image.jpg` | 루트 짧은 주소의 카카오톡·문자 미리보기 이미지 |
| `sangokxi-plus/og-image.jpg`, `sangokxi/og-image.jpg` | 각 페이지의 미리보기 이미지 |

## 커뮤니티 섹션 이미지
`index.html`의 `#community` 카드 이미지는 공식 자료에 시설 사진이 없어 AI로 생성한 **연출 이미지**입니다.
표시·광고 오해가 없도록 각 카드 우측 상단에 `연출 이미지` 태그를, 카드 하단에
`※ 위 커뮤니티 이미지는 이해를 돕기 위한 연출 이미지로 실제 시설과 다를 수 있습니다.` 문구를 고정 표기합니다.
다른 톤의 이미지로 바꾸려면 `assets/img/community/`에 같은 파일명(800/1600 WebP)으로 교체하면 됩니다.

## 방문예약 폼 연동
`index.html`, `sangokxi-plus/index.html`, `sangokxi/index.html` 세 페이지의 하단 "관심고객 등록(방문예약)" 폼은 Google Forms
`산곡역 자이힐스 방문예약 & 주차등록`(formId `1P4NYco11sUy7OW8zmVNVYY8lwE853Hwrph3l9Z80i6c`)으로
직접 전송됩니다. 제출하면 응답이 구글폼 응답 목록(및 연결된 스프레드시트)에 쌓입니다.

| 항목 | 전송 파라미터 |
|---|---|
| 성함 | `entry.1323426107` |
| 연락처 | `entry.1738718895` |
| 방문 희망 시간 | `entry.1263458129_year/_month/_day/_hour/_minute` |
| 개인정보 동의 | `entry.78958199` = `동의합니다` |
| [선택] 광고성 정보 수신 동의 | `entry.541821447` = `동의합니다` (체크한 경우만) |
| 방문 희망 시간대(선택) | `entry.555855829` = `10:00`~`18:00` |

페이지의 `관심 평형` 항목은 구글폼에 해당 질문이 없어 전송하지 않습니다(화면 요약에만 표시).

`ad/index.html`의 방문예약 폼은 같은 구글폼으로 전송하며, 날짜+시간대를 1시간 단위로 받아
`방문 희망 시간`(연·월·일·시)과 `방문 희망 시간대(선택)` 두 칸에 함께 기록합니다.
메타 광고는 이 `/ad/` 페이지로만 보내고 인스턴트 양식은 쓰지 않습니다.

## SEO 기본 세팅
| 파일 | 내용 |
|---|---|
| `robots.txt` | 전체 허용(`Allow: /`) + 네이버 Yeti·다음 Daumoa 허용 + `sitemap.xml` 위치 안내 (noindex 페이지도 크롤러가 읽어야 색인에서 빠지므로 `Disallow`는 쓰지 않음) |
| `sitemap.xml` | 색인 허용 페이지만 등록 — `/`, `/privacy/` (`/ad/`·`/link/`·`/sangokxi/`·`/sangokxi-plus/`는 noindex라 제외, `lastmod` 갱신 필요) |
| `index.html` / `ad/index.html` | JSON-LD `ApartmentComplex`(정식 명칭·주소·2,706세대·전화) — `/ad/`는 `RealEstateAgent`(이루다 디벨롭먼트) 함께 |

- 구조화 데이터에는 **화면에 표시된 사실만** 넣습니다. 평점·후기·실적 카운터·`중도금 무이자` 같은 미확인 수치는 넣지 않습니다.
- **검색 노출 정책(2026-12-02 확정)**: 메인 `/`(현재 `index, follow` + canonical)만 검색엔진 색인을 허용합니다. `/ad/`·`/link/`·`/sangokxi/`·`/sangokxi-plus/`는 `<meta name="robots" content="noindex, nofollow">`로 비노출을 유지하고, `/privacy/`는 기존부터 `index,follow`입니다.
- 노출을 넓히려면 해당 페이지의 meta robots 한 줄을 `index, follow`로 바꾸고 `sitemap.xml`에 그 URL을 추가하면 됩니다.
- `/ad/`의 신청 동선 안내는 `#process` 섹션(30초 신청 → 5분 내 확정 연락 → 방문·주차등록)입니다. 문구를 바꿀 때는 히어로 `접수 후 5분 내`, 신청 폼 하단 안내, 완료 문구의 `5분 내`와 함께 맞춰 주세요.
