export default {
  "version": 3,
  "updated": "2026-12-01",
  "unit": "kg",
  "structure": "상체 우선 8회차 한 바퀴. 밀기/당기기/하체/상체 가벼운 날을 두 버전씩 번갈아 기구를 골고루 사용. 요일 고정 없이 순서대로, 건너뛰기 없음",
  "order": [
    "P1",
    "L1",
    "LA",
    "U1",
    "P2",
    "L2",
    "LB",
    "U2"
  ],
  "weight_recording": {
    "barbell": "바 포함 총무게",
    "smith": "원판 무게 합계만 (바 무게 제외)",
    "plate_loaded": "T바로우, 레그프레스는 원판 무게 합계만",
    "ez_bar": "바 포함 총무게",
    "dumbbell_each": "한 손 무게 (kg)",
    "machine": "핀 꽂은 무게"
  },
  "progression": {
    "method": "이중 진행: 모든 세트에서 횟수 범위 윗값을 채우면 다음 회차에 무게 증가",
    "increment": {
      "upper_barbell": 2.5,
      "lower_barbell": 5,
      "smith": 2.5,
      "plate_loaded": 5,
      "ez_bar": 2.5,
      "dumbbell_each": 2.5,
      "machine": 2.5
    },
    "bodyweight": "풀업, 딥스: 범위 윗값을 채우면 덤벨을 발 사이에 끼우거나 딥스 벨트로 2.5kg 추가. 복근 맨몸 종목은 무게 대신 levels 순서로 난이도를 올림",
    "dumbbell_step_setting": "덤벨 간격은 기본 2.5kg(약 5lb), 앱 설정에서 변경 가능"
  },
  "deload": {
    "every_sessions": 30,
    "rule": "종목과 무게는 유지, 세트 수만 절반",
    "auto_suggest": "같은 종목이 2회차 연속 횟수가 떨어지면 30회차 전이라도 디로드 제안"
  },
  "start_weight_note": "3대는 추정 1RM(벤치 70kg, 스쿼트 110kg, 데드 120kg)의 약 75%. 나머지는 보수 추정. start가 null인 머신은 첫 회차에 범위 윗값에서 2~3회 여유 남는 무게로 정함",
  "sessions": [
    {
      "id": "P1",
      "name": "밀기 1 (가슴)",
      "exercises": [
        {
          "name": "벤치프레스",
          "sets": 4,
          "reps": [
            5,
            6
          ],
          "aux": false,
          "type": "barbell",
          "start": 52.5,
          "alts": [
            "덤벨 벤치프레스"
          ]
        },
        {
          "name": "인클라인 덤벨프레스",
          "sets": 3,
          "reps": [
            8,
            10
          ],
          "aux": false,
          "type": "dumbbell_each",
          "start": 16.0,
          "alts": [
            "스미스 인클라인 프레스"
          ]
        },
        {
          "name": "덤벨 사이드 레터럴",
          "sets": 4,
          "reps": [
            12,
            20
          ],
          "aux": false,
          "type": "dumbbell_each",
          "start": 4.5,
          "alts": [
            "사이드 레터럴 머신"
          ]
        },
        {
          "name": "케이블 푸시다운",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": true,
          "type": "machine",
          "start": 18.0,
          "alts": [
            "딥스"
          ]
        },
        {
          "name": "행잉 레그레이즈",
          "sets": 3,
          "reps": [
            8,
            15
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "디클라인 레그레이즈"
          ],
          "levels": [
            "무릎 굽혀 가슴 쪽으로 올리기",
            "다리 펴서 골반 높이까지",
            "다리 펴서 손잡이(바)까지"
          ],
          "level_rule": "현재 단계에서 3×15를 반동 없이 채우면 다음 단계로, 다음 단계는 8회부터 다시 시작",
          "start_level": 1
        }
      ]
    },
    {
      "id": "L1",
      "name": "당기기 1 (등 너비)",
      "exercises": [
        {
          "name": "풀업",
          "sets": 4,
          "reps": [
            6,
            8
          ],
          "aux": false,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "어시스트 풀업"
          ]
        },
        {
          "name": "랫풀다운 (넓은 그립)",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "type": "machine",
          "start": 45.5,
          "alts": [
            "랫풀다운 (중간 그립)"
          ]
        },
        {
          "name": "원암 덤벨로우",
          "sets": 3,
          "reps": [
            8,
            12
          ],
          "aux": false,
          "type": "dumbbell_each",
          "start": 18.0,
          "alts": [
            "시티드로우"
          ]
        },
        {
          "name": "페이스풀",
          "sets": 3,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "machine",
          "start": 13.5,
          "alts": [
            "리어 델트 머신"
          ]
        },
        {
          "name": "EZ바 컬",
          "sets": 3,
          "reps": [
            8,
            12
          ],
          "aux": true,
          "type": "ez_bar",
          "start": 20.0,
          "alts": [
            "덤벨 바이셉컬"
          ]
        },
        {
          "name": "케이블 크런치",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "abs": true,
          "type": "machine",
          "start": 22.5,
          "alts": [
            "디클라인 크런치"
          ]
        }
      ]
    },
    {
      "id": "LA",
      "name": "하체 A (스쿼트)",
      "exercises": [
        {
          "name": "백스쿼트",
          "sets": 4,
          "reps": [
            5,
            6
          ],
          "aux": false,
          "type": "barbell",
          "start": 82.5,
          "alts": [
            "스미스 스쿼트",
            "레그프레스"
          ]
        },
        {
          "name": "루마니안 데드리프트",
          "sets": 3,
          "reps": [
            8,
            10
          ],
          "aux": false,
          "type": "barbell",
          "start": 60.0,
          "alts": [
            "덤벨 루마니안 데드리프트"
          ]
        },
        {
          "name": "레그컬",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": true,
          "type": "machine",
          "start": 32.0,
          "alts": []
        },
        {
          "name": "디클라인 크런치",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "케이블 크런치"
          ],
          "levels": [
            "맨몸",
            "원판 5kg 가슴에 안고",
            "원판 10kg 가슴에 안고"
          ],
          "level_rule": "현재 단계에서 3×15를 채우면 다음 단계로",
          "start_level": 1
        }
      ]
    },
    {
      "id": "U1",
      "name": "상체 가벼운 날 1",
      "note": "무거운 복합 운동 없음. 세트 사이 휴식 60~90초",
      "exercises": [
        {
          "name": "스미스 인클라인 프레스",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "type": "smith",
          "start": 22.5,
          "alts": [
            "인클라인 덤벨프레스"
          ]
        },
        {
          "name": "랫풀다운 (중간 그립)",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "type": "machine",
          "start": 45.5,
          "alts": [
            "어시스트 풀업"
          ]
        },
        {
          "name": "사이드 레터럴 머신",
          "sets": 4,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "machine",
          "start": null,
          "alts": [
            "덤벨 사이드 레터럴"
          ]
        },
        {
          "name": "리어 델트 머신",
          "sets": 3,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "machine",
          "start": null,
          "alts": [
            "페이스풀"
          ]
        },
        {
          "name": "인클라인 덤벨컬",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": true,
          "type": "dumbbell_each",
          "start": 7.0,
          "alts": [
            "케이블 컬"
          ]
        },
        {
          "name": "케이블 오버헤드 트라이셉 익스텐션",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": true,
          "type": "machine",
          "start": 13.5,
          "alts": [
            "덤벨 오버헤드 익스텐션"
          ]
        },
        {
          "name": "앱 롤아웃 (무릎)",
          "sets": 3,
          "reps": [
            8,
            12
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "디클라인 크런치"
          ],
          "levels": [
            "무릎 대고 짧게",
            "무릎 대고 몸이 거의 펴질 때까지",
            "무릎 대고 끝에서 2초 멈춤"
          ],
          "level_rule": "현재 단계에서 3×12를 허리 꺾이지 않고 채우면 다음 단계로",
          "start_level": 1
        }
      ]
    },
    {
      "id": "P2",
      "name": "밀기 2 (어깨, 윗가슴)",
      "exercises": [
        {
          "name": "스미스 오버헤드프레스",
          "sets": 4,
          "reps": [
            6,
            8
          ],
          "aux": false,
          "type": "smith",
          "start": 22.5,
          "alts": [
            "머신 숄더 프레스",
            "바벨 오버헤드프레스"
          ]
        },
        {
          "name": "인클라인 바벨 벤치프레스",
          "sets": 3,
          "reps": [
            6,
            8
          ],
          "aux": false,
          "type": "barbell",
          "start": 42.5,
          "alts": [
            "스미스 인클라인 프레스"
          ]
        },
        {
          "name": "딥스",
          "sets": 3,
          "reps": [
            8,
            12
          ],
          "aux": false,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "가슴 플라이 머신"
          ]
        },
        {
          "name": "사이드 레터럴 머신",
          "sets": 4,
          "reps": [
            12,
            15
          ],
          "aux": false,
          "type": "machine",
          "start": null,
          "alts": [
            "덤벨 사이드 레터럴"
          ]
        },
        {
          "name": "EZ바 스컬크러셔",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": true,
          "type": "ez_bar",
          "start": 17.5,
          "alts": [
            "케이블 오버헤드 트라이셉 익스텐션"
          ]
        },
        {
          "name": "행잉 레그레이즈",
          "sets": 3,
          "reps": [
            8,
            15
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "디클라인 레그레이즈"
          ],
          "levels": [
            "무릎 굽혀 가슴 쪽으로 올리기",
            "다리 펴서 골반 높이까지",
            "다리 펴서 손잡이(바)까지"
          ],
          "level_rule": "현재 단계에서 3×15를 반동 없이 채우면 다음 단계로, 다음 단계는 8회부터 다시 시작",
          "start_level": 1
        }
      ]
    },
    {
      "id": "L2",
      "name": "당기기 2 (등 두께)",
      "exercises": [
        {
          "name": "바벨로우",
          "sets": 4,
          "reps": [
            6,
            8
          ],
          "aux": false,
          "type": "barbell",
          "start": 37.5,
          "alts": [
            "T바로우"
          ]
        },
        {
          "name": "T바로우",
          "sets": 3,
          "reps": [
            8,
            10
          ],
          "aux": false,
          "type": "plate_loaded",
          "start": 20.0,
          "alts": [
            "원암 덤벨로우"
          ]
        },
        {
          "name": "시티드로우 (좁은 그립)",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": true,
          "type": "machine",
          "start": 41.0,
          "alts": [
            "랫풀다운 (좁은 그립)"
          ]
        },
        {
          "name": "리어 델트 머신",
          "sets": 3,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "machine",
          "start": null,
          "alts": [
            "페이스풀"
          ]
        },
        {
          "name": "덤벨 해머컬",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": true,
          "type": "dumbbell_each",
          "start": 9.0,
          "alts": [
            "케이블 로프 해머컬"
          ]
        },
        {
          "name": "케이블 크런치",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "abs": true,
          "type": "machine",
          "start": 22.5,
          "alts": [
            "디클라인 크런치"
          ]
        }
      ]
    },
    {
      "id": "LB",
      "name": "하체 B (데드리프트)",
      "exercises": [
        {
          "name": "데드리프트",
          "sets": 3,
          "reps": [
            5,
            5
          ],
          "aux": false,
          "type": "barbell",
          "start": 87.5,
          "alts": [
            "랙풀"
          ]
        },
        {
          "name": "레그프레스",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "type": "plate_loaded",
          "start": 82.5,
          "alts": [
            "스미스 스쿼트"
          ]
        },
        {
          "name": "레그 익스텐션",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": true,
          "type": "machine",
          "start": 32.0,
          "alts": []
        },
        {
          "name": "디클라인 크런치",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "케이블 크런치"
          ],
          "levels": [
            "맨몸",
            "원판 5kg 가슴에 안고",
            "원판 10kg 가슴에 안고"
          ],
          "level_rule": "현재 단계에서 3×15를 채우면 다음 단계로",
          "start_level": 1
        }
      ]
    },
    {
      "id": "U2",
      "name": "상체 가벼운 날 2",
      "note": "무거운 복합 운동 없음. 세트 사이 휴식 60~90초",
      "exercises": [
        {
          "name": "가슴 플라이 머신",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": false,
          "type": "machine",
          "start": null,
          "alts": [
            "케이블 플라이"
          ]
        },
        {
          "name": "랫풀다운 (좁은 그립)",
          "sets": 3,
          "reps": [
            10,
            12
          ],
          "aux": false,
          "type": "machine",
          "start": 41.0,
          "alts": [
            "어시스트 풀업"
          ]
        },
        {
          "name": "케이블 사이드 레터럴 (한 손씩)",
          "sets": 3,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "machine",
          "start": 4.5,
          "alts": [
            "사이드 레터럴 머신"
          ]
        },
        {
          "name": "덤벨 리어델트 플라이",
          "sets": 3,
          "reps": [
            15,
            20
          ],
          "aux": false,
          "type": "dumbbell_each",
          "start": 4.5,
          "alts": [
            "리어 델트 머신"
          ]
        },
        {
          "name": "케이블 컬",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": true,
          "type": "machine",
          "start": 13.5,
          "alts": [
            "덤벨 바이셉컬"
          ]
        },
        {
          "name": "케이블 로프 푸시다운",
          "sets": 3,
          "reps": [
            12,
            15
          ],
          "aux": true,
          "type": "machine",
          "start": 16.0,
          "alts": [
            "딥스"
          ]
        },
        {
          "name": "앱 롤아웃 (무릎)",
          "sets": 3,
          "reps": [
            8,
            12
          ],
          "aux": false,
          "abs": true,
          "type": "bodyweight",
          "start": 0,
          "alts": [
            "디클라인 크런치"
          ],
          "levels": [
            "무릎 대고 짧게",
            "무릎 대고 몸이 거의 펴질 때까지",
            "무릎 대고 끝에서 2초 멈춤"
          ],
          "level_rule": "현재 단계에서 3×12를 허리 꺾이지 않고 채우면 다음 단계로",
          "start_level": 1
        }
      ]
    }
  ],
  "unit_note": "기록은 kg. 헬스장 원판과 덤벨은 lb라서 앱이 다음 무게를 보여줄 때 가장 가까운 lb도 같이 표시"
};
