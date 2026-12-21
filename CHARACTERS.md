# 트릭컬 리바이브 사도 정보 수집 데이터베이스

`characters.json`은 사도와 속성 데이터를 저장하는 JSON 파일입니다. 이 저장소는 이 파일을 별도의 저장소로 분리해 여러 애플리케이션에서 공용으로 사용하기 위한 데이터 저장소입니다.

## 데이터 형식

루트는 사도 객체의 배열입니다.

```json
[
  {
    "id": "gabia",
    "name": "가비아",
    "aliases": [],
    "attributes": {
      "personality": "innocent",
      "race": "elemental",
      "role": "supporter",
      "position": "middle",
      "attackType": "magic"
    }
  }
]
```

현재 파일에는 140명의 사도가 있으며, 모든 `id`는 고유합니다.

## 필드

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `id` | `string` | 예 | 사도의 고유 식별자 |
| `name` | `string` | 예 | 사도의 정식 이름 |
| `aliases` | `string[]` | 예 | 검색에 사용할 별칭 목록 |
| `attributes` | `object` | 예 | 다섯 속성을 모두 포함하는 객체 |

### `id`

- 전체 파일에서 중복되지 않아야 합니다.
- 기존 사도의 `id`는 변경하지 않습니다.
- 현재 형식은 `apostle_` 뒤에 3자리 숫자를 붙인 형태입니다.

### `name`

- 화면에 표시할 사도의 정식 이름입니다.
- 빈 문자열이나 공백만 있는 문자열은 허용하지 않습니다.

### `aliases`

- 검색에 사용할 별칭 문자열 배열입니다.
- 별칭이 없으면 빈 배열 `[]`을 사용합니다.
- 별칭은 정답 판단의 기준이 아니라 검색 보조 데이터입니다.

### `attributes`

다음 다섯 키가 모두 필요합니다. JSON에는 영어 코드를 사용하며, 한글 표시는 소비 애플리케이션에서 매핑합니다.

#### `personality` — 성격

| 값 | 의미 |
| --- | --- |
| `innocent` | 순수 |
| `composed` | 냉정 |
| `mad` | 광기 |
| `vivacious` | 활발 |
| `depressed` | 우울 |
| `resonance` | 공명 |

#### `race` — 종족

| 값 | 의미 |
| --- | --- |
| `sprite` | 요정 |
| `witch` | 마녀 |
| `elf` | 엘프 |
| `werebeast` | 수인 |
| `elemental` | 정령 |
| `phantom` | 유령 |
| `dragon` | 용족 |
| `mystic` | 미스틱 |

#### `role` — 역할

| 값 | 의미 |
| --- | --- |
| `tank` | 탱커 |
| `dealer` | 딜러 |
| `supporter` | 서포터 |

#### `position` — 배치열

| 값 | 의미 |
| --- | --- |
| `front` | 전열 |
| `middle` | 중열 |
| `back` | 후열 |
| `all` | 모든열 |

#### `attackType` — 공격 방식

| 값 | 의미 |
| --- | --- |
| `physical` | 물리 |
| `magic` | 마법 |

## 수정 규칙

AI 코딩 도구나 사람이 데이터를 수정할 때는 다음 규칙을 지킵니다.

1. 루트는 배열로 유지합니다.
2. 모든 사도에 `id`, `name`, `aliases`, `attributes`를 포함합니다.
3. `id`는 전체 파일에서 중복되지 않게 합니다.
4. 기존 사도의 `id`를 변경하지 않습니다.
5. `name`은 빈 문자열이 아니어야 합니다.
6. `aliases`는 문자열 배열이어야 합니다.
7. `attributes`의 다섯 키를 모두 포함합니다.
8. 속성 값은 허용 목록에 있는 코드와 정확히 일치해야 합니다.
9. 대소문자와 철자를 임의로 바꾸지 않습니다.
10. `image` 필드를 추가하지 않습니다.
11. 기존 속성을 변경할 때는 과거 기록과 호환성을 확인합니다.

## 사도 추가 예시

새 사도는 배열에 객체를 추가합니다.

```json
{
  "id": "apostle_141",
  "name": "새 사도",
  "aliases": [],
  "attributes": {
    "personality": "composed",
    "race": "elf",
    "role": "dealer",
    "position": "back",
    "attackType": "physical"
  }
}
```

추가 전에는 `id` 중복, 필수 필드, 속성 코드, JSON 쉼표를 확인합니다.

## 검증

변경 후에는 최소한 다음 항목을 검사합니다.

- JSON 파싱 성공
- 루트가 배열
- 모든 요소가 객체
- 모든 `id`가 고유
- `id`, `name`, `aliases`, `attributes`가 존재
- `name`이 빈 문자열이 아닌지
- `aliases`가 문자열 배열
- `attributes`의 다섯 키가 존재
- 속성 값이 허용 목록에 포함
- `image` 필드가 없음

Node.js 검증 예시입니다.

```bash
node <<'NODE'
const fs = require("fs");

const chars = JSON.parse(fs.readFileSync("characters.json", "utf8"));
const allowed = {
  personality: ["innocent", "composed", "mad", "vivacious", "depressed", "resonance"],
  race: ["sprite", "witch", "elf", "werebeast", "elemental", "phantom", "dragon", "mystic"],
  role: ["tank", "dealer", "supporter"],
  position: ["front", "middle", "back", "all"],
  attackType: ["physical", "magic"],
};

if (!Array.isArray(chars)) throw new Error("루트는 배열이어야 합니다.");
if (new Set(chars.map((c) => c.id)).size !== chars.length) {
  throw new Error("id가 중복됩니다.");
}

for (const c of chars) {
  if (!c || typeof c !== "object") throw new Error("사도는 객체여야 합니다.");
  if (typeof c.id !== "string" || !c.id) throw new Error("유효하지 않은 id");
  if (typeof c.name !== "string" || !c.name) throw new Error(`${c.id}: 유효하지 않은 name`);
  if (!Array.isArray(c.aliases) || c.aliases.some((v) => typeof v !== "string")) {
    throw new Error(`${c.id}: aliases는 문자열 배열이어야 합니다.`);
  }
  for (const [key, values] of Object.entries(allowed)) {
    if (!c.attributes || !values.includes(c.attributes[key])) {
      throw new Error(`${c.id}: 잘못된 ${key}`);
    }
  }
  if ("image" in c) throw new Error(`${c.id}: image 필드는 사용하지 않습니다.`);
}

console.log(`검증 완료: ${chars.length}개 사도`);
NODE
```

## 소비 애플리케이션 가이드

애플리케이션은 다음 순서로 데이터를 처리하는 것을 권장합니다.

1. UTF-8로 파일을 읽고 JSON을 파싱합니다.
2. 루트 배열과 필수 필드를 검증합니다.
3. `id`를 키로 하는 맵을 만들고 중복을 검사합니다.
4. 속성 코드를 한글 표시값으로 변환합니다.
5. 검색 시 `name`과 `aliases`를 함께 사용합니다.
6. 정답 후보로 사용할 때는 `id`와 `attributes`를 기준으로 처리합니다.

## AI 코딩 프롬프트

AI 코딩 도구에 이 저장소를 추가할 때는 아래 프롬프트를 사용합니다. `https://github.com/boldle/characters`는 가상의 저장소 주소입니다.

```text
다음 저장소를 코딩 컨텍스트에 포함해 주세요.

https://github.com/boldle/characters

이 저장소의 `characters.json`을 캐릭터 데이터의 기준(source of truth)으로 사용합니다.
코드를 작성하기 전에 저장소의 `README.md`와 `characters.json`을 먼저 읽고,
다음 규칙을 반드시 지켜 주세요.

1. `characters.json`의 루트는 캐릭터 객체 배열입니다.
2. 각 캐릭터에는 `id`, `name`, `aliases`, `attributes`가 있어야 합니다.
3. `id`는 전체 데이터에서 고유해야 하며 기존 `id`를 변경하지 않습니다.
4. `aliases`는 문자열 배열이며 별칭이 없으면 `[]`를 사용합니다.
5. `attributes`에는 `personality`, `race`, `role`, `position`, `attackType`가 모두 있어야 합니다.
6. 속성 값은 README에 정의된 영어 코드만 사용합니다.
7. 한글 표시는 JSON 값이 아니라 애플리케이션의 표시 매핑으로 변환합니다.
8. `image` 필드는 추가하지 않습니다.
9. 데이터를 수정할 때는 JSON 구문, `id` 중복, 필수 필드, 속성 코드 허용 목록을 검증합니다.
10. 기존 데이터의 의미를 추측하지 말고, 불확실한 내용은 질문하거나 README와 JSON을 확인합니다.

요청한 작업:
[여기에 구현할 기능이나 변경 내용을 작성]

완료 조건:
- 요청한 기능이 정상 동작한다.
- `characters.json`의 스키마와 허용 값을 깨뜨리지 않는다.
- 데이터 수정이 필요하면 변경 전후의 검증 결과를 설명한다.
- 변경한 파일과 주요 변경 이유를 간단히 요약한다.
```

프롬프트의 `[여기에 구현할 기능이나 변경 내용을 작성]` 부분을 실제 작업으로 바꿔 사용합니다. 저장소 주소가 실제 주소로 바뀌는 경우에는 첫 줄의 URL만 교체하면 됩니다.

### 기존 프롬프트에 추가하는 형태

이미 작성한 프롬프트가 있는 경우에는 아래 내용을 그 프롬프트 끝에 추가합니다.

```text
추가 컨텍스트:
https://github.com/boldle/characters

위 저장소를 캐릭터 데이터의 기준(source of truth)으로 사용해 주세요.
작업을 시작하기 전에 해당 저장소의 README.md와 characters.json을 읽고,
아래 규칙을 기존 요청과 함께 적용해 주세요.

- characters.json의 루트는 캐릭터 객체 배열입니다.
- 각 캐릭터는 id, name, aliases, attributes를 포함합니다.
- id는 전체 데이터에서 고유하며 기존 id를 변경하지 않습니다.
- aliases는 문자열 배열이며 별칭이 없으면 []를 사용합니다.
- attributes에는 personality, race, role, position, attackType이 모두 있어야 합니다.
- 속성 값은 README에 정의된 영어 코드만 사용합니다.
- 한글 표시는 JSON 값이 아니라 애플리케이션의 표시 매핑으로 변환합니다.
- image 필드는 추가하지 않습니다.
- 데이터 수정 시 JSON 구문, id 중복, 필수 필드, 속성 코드 허용 목록을 검증합니다.
- 확실하지 않은 데이터 의미는 추측하지 않고 README와 JSON을 확인합니다.

기존 요청의 완료 조건에 다음을 추가합니다.
- characters.json의 스키마와 허용 값을 깨뜨리지 않았는지 확인한다.
- 데이터 변경이 있으면 변경 전후 검증 결과를 설명한다.
- 변경한 파일과 주요 변경 이유를 간단히 요약한다.
```