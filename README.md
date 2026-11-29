# sangokxi-hills.github.io

산곡역 자이 힐스테이트 하늘채 분양 안내 페이지 (GitHub Pages 사용자 사이트)

- 큰글씨판(어르신·모바일 가독성): https://sangokxi-hills.github.io/sangokxi-plus/
- 기본판: https://sangokxi-hills.github.io/sangokxi/
- 짧은 주소(큰글씨판이 바로 열림): https://sangokxi-hills.github.io/
- 통합 링크 허브(인스타그램·블로그 프로필 링크용): https://sangokxi-hills.github.io/link/
- 분양문의 1800-8919

## 구성
| 경로 | 내용 |
|---|---|
| `sangokxi-plus/index.html` | 큰글씨판 (원본: `sangokxi-info/sangokxi-plus`) |
| `sangokxi/index.html` | 기본판 (원본: `sangokxi-info/sangokxi`) |
| `index.html` | 루트 = 큰글씨판 본문 (짧은 주소로 접속하면 큰글씨판이 바로 표시) |
| `link/index.html` | 통합 링크 허브 — 방문예약·카카오톡 상담·전화·블로그를 한 화면에 (인스타·블로그 유입용) |
| `og-image.jpg` | 루트 짧은 주소의 카카오톡·문자 미리보기 이미지 |
| `sangokxi-plus/og-image.jpg`, `sangokxi/og-image.jpg` | 각 페이지의 미리보기 이미지 |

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

페이지의 `관심 평형` 항목은 구글폼에 해당 질문이 없어 전송하지 않습니다(화면 요약에만 표시).
