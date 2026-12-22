/* 우니조아 타로 (2026-12-13 소율 승인: 게임처럼 손맛 나는 타로)
   - 덱: 메이저 22장을 한국 신화 장면으로 새로 그린 '우니조아 달빛 카드'(기존 덱·다른 앱 그림 복제 금지)
   - 손맛: 꾹 눌러 섞기 → 밀어서 떼기 → 부채 훑기 → 골라 끌어올리기 → 꾹 눌러 뒤집기. 단계마다 진동·소리(소리는 기본 꺼짐)
   - 해석: 카드마다 오행(0나무 1불 2흙 3쇠 4물)과 움직임(0시작 1멈춤 2전환 3완성)을 매겨 세 장을 한 문단으로 잇는다(AI 없이)
   window.WJT = { DECK, TOPIC, flow(), table() } — 화면(src/v2/app.js V.tarot)이 이걸 쓴다.
   움직임은 transform·opacity만. 동작 줄이기면 섞기·떼기를 건너뛰고 바로 고르기. 기울기(tilt) 효과는 쓰지 않는다 */
(function(){
  'use strict';
  /* ---------- 덱 ---------- */
  /* n 이름 · tr 전통 이름 · el 오행 · mv 움직임 · k 바로 선 뜻 · rk 거꾸로 선 뜻
     u / r = [연애, 재물, 일, 지금 고민] 한 줄 · d 오늘의 한 장 메시지 · a 오늘 해 볼 일 */
  var DECK = [
    { n:'길 떠나는 나그네', tr:'바보', el:0, mv:0, k:'새 출발', rk:'성급함',
      u:['계산보다 설렘이 앞서는 인연이에요. 가볍게 먼저 말을 걸어도 좋아요.', '해 보지 않은 돈길이 열려요. 작게 시작하면 배우는 게 더 커요.', '처음 해 보는 일이 기회예요. 서툴러도 첫걸음이 중요해요.', '아직 정해진 게 없다는 건 어디로든 갈 수 있다는 뜻이에요.'],
      r:['들뜬 마음에 서두르기 쉬워요. 한 박자만 쉬고 다가가요.', '충동구매와 즉흥 투자를 조심할 때예요.', '준비 없이 뛰어들면 같은 자리를 맴돌기 쉬워요.', '떠나고 싶은 마음이 진짜인지, 피하고 싶은 건지 먼저 살펴요.'],
      d:'오늘은 구름다리 위 첫걸음 같은 날이에요. 낯선 쪽으로 한 발만 내디뎌 봐요.', a:'평소 안 가던 길로 걸어 보기' },
    { n:'솜씨꾼 도깨비', tr:'마법사', el:1, mv:0, k:'재주와 실행', rk:'말뿐인 계획',
      u:['내 매력을 꺼내 보일 때예요. 먼저 표현한 사람이 흐름을 쥐어요.', '가진 재주가 돈이 되는 흐름이에요. 손에 익은 걸 팔아 봐요.', '필요한 도구는 이미 다 손에 있어요. 지금 시작하면 돼요.', '방법은 있어요. 미루던 첫 단계를 오늘 해 보세요.'],
      r:['말은 달콤한데 행동이 따라오지 않는 관계일 수 있어요.', '그럴듯한 돈 이야기에 마음이 흔들려요. 한 번 더 따져 봐요.', '계획만 늘고 손은 안 움직이고 있어요.', '재주를 엉뚱한 데 쓰고 있지 않은지 살펴요.'],
      d:'방망이 하나로 무엇이든 만드는 날이에요. 미뤄 둔 일을 손에 쥐어 봐요.', a:'10분 안에 끝낼 일 하나 바로 하기' },
    { n:'달 우물 무녀', tr:'여사제', el:4, mv:1, k:'직감과 기다림', rk:'감춰진 마음',
      u:['말보다 눈빛으로 통하는 사이예요. 서두르지 말고 지켜봐요.', '조용히 모으는 돈이 오래가요. 지금은 지키는 쪽이 이겨요.', '아직 드러나지 않은 정보가 있어요. 조금 더 알아본 뒤 움직여요.', '답은 이미 마음속에 있어요. 조용한 시간에 떠올라요.'],
      r:['서로 속마음을 숨기고 있어요. 한쪽이 먼저 열어야 풀려요.', '모르는 데서 돈이 새고 있을 수 있어요. 자동이체부터 살펴요.', '혼자 끙끙 앓고 있어요. 믿을 사람에게 한 번 털어놔요.', '직감을 무시하고 있어요. 처음 든 느낌을 다시 떠올려 봐요.'],
      d:'달이 비친 우물처럼 마음이 맑아지는 날이에요. 처음 든 느낌을 믿어 봐요.', a:'잠들기 전 떠오른 생각 한 줄 적기' },
    { n:'꽃 피우는 삼신', tr:'여황제', el:0, mv:3, k:'풍요와 돌봄', rk:'지나친 돌봄',
      u:['아끼고 챙겨 주는 마음이 열매를 맺어요. 따뜻한 인연이에요.', '키워 온 것이 불어나는 흐름이에요. 꾸준함이 보답받아요.', '돌보고 가꾸는 일에서 성과가 나요. 팀을 챙기면 일이 풀려요.', '잘 자라고 있어요. 조급해하지 않아도 꽃은 피어요.'],
      r:['주기만 하다 지쳐 있어요. 받는 연습도 필요해요.', '편안함에 기대 씀씀이가 커졌어요. 한 달만 줄여 봐요.', '남의 일까지 떠안아 내 일이 밀리고 있어요.', '나를 돌보는 걸 잊고 있어요. 오늘은 나부터 챙겨요.'],
      d:'꽃밭에 열매가 맺히는 날이에요. 나에게 맛있는 걸 하나 선물해요.', a:'나를 위한 작은 선물 하나' },
    { n:'산을 다스리는 임금', tr:'황제', el:3, mv:3, k:'질서와 책임', rk:'고집',
      u:['믿음직하게 기댈 수 있는 관계예요. 약속을 지키면 깊어져요.', '규칙을 세우면 돈이 모여요. 예산표 하나가 힘이 돼요.', '내가 판을 이끌 때예요. 결정을 미루지 마세요.', '기준을 하나 세우면 흔들림이 멈춰요.'],
      r:['한쪽이 너무 주도하고 있어요. 상대 말을 끝까지 들어 봐요.', '내 방식만 고집하다 기회를 놓칠 수 있어요.', '윗사람과 부딪히기 쉬워요. 말투를 한 번 고르세요.', '통제하려 할수록 꼬여요. 하나쯤은 내려놓아도 돼요.'],
      d:'산처럼 단단하게 서는 날이에요. 미뤄 둔 결정을 하나 내려 봐요.', a:'할 일 목록에 순서 매기기' },
    { n:'서당 훈장', tr:'교황', el:2, mv:3, k:'가르침과 믿음', rk:'틀에 갇힘',
      u:['주변의 축복을 받는 인연이에요. 소개팅이나 어른의 연결도 좋아요.', '검증된 방법이 돈을 지켜요. 전문가 조언을 들어 봐요.', '배우는 일에 운이 붙어요. 자격증·교육이 문을 열어요.', '먼저 겪은 사람의 한마디가 길잡이가 돼요.'],
      r:['남의 기준에 맞춘 연애에 지쳐 있어요. 내 마음을 먼저 봐요.', '남들 다 한다는 투자에 휩쓸리지 마세요.', '낡은 방식만 고집하면 뒤처져요. 새 방법을 하나 들여요.', '정답을 밖에서만 찾고 있어요. 내 경험도 답이에요.'],
      d:'좋은 스승을 만나는 날이에요. 궁금한 걸 한 번 물어보세요.', a:'선배나 어른께 안부 한 줄 보내기' },
    { n:'오작교 두 사람', tr:'연인', el:0, mv:2, k:'끌림과 선택', rk:'흔들리는 마음',
      u:['서로를 향해 다리가 놓이는 때예요. 마음을 확인하기 좋아요.', '같이 하는 일에서 돈이 나와요. 동업·협업을 살펴봐요.', '마음이 끌리는 쪽을 고르세요. 좋아하는 일이 오래가요.', '두 갈래 중 하나를 고를 때예요. 마음이 가는 쪽이 답이에요.'],
      r:['마음이 둘로 갈라져 있어요. 확실하지 않으면 서두르지 마요.', '돈 문제로 가까운 사람과 엇갈리기 쉬워요.', '조건과 마음 사이에서 갈팡질팡하고 있어요.', '선택을 미룰수록 다리가 멀어져요. 기한을 정해요.'],
      d:'까치가 다리를 놓는 날이에요. 보고 싶은 사람에게 먼저 연락해 봐요.', a:'고마운 사람에게 마음 전하기' },
    { n:'백마 수레', tr:'전차', el:1, mv:0, k:'전진과 승리', rk:'방향 잃음',
      u:['망설이지 말고 다가갈 때예요. 적극적인 쪽이 이겨요.', '목표를 세우고 밀어붙이면 들어와요. 속도가 붙어요.', '경쟁에서 앞서는 흐름이에요. 지금 치고 나가요.', '멈춰 있던 일이 굴러가기 시작해요.'],
      r:['밀어붙이기만 하면 상대가 물러나요. 속도를 맞춰요.', '급하게 벌인 일에서 돈이 샐 수 있어요.', '여러 방향으로 힘이 흩어져 있어요. 하나만 골라요.', '어디로 가는지부터 다시 정해요. 그다음에 달려도 늦지 않아요.'],
      d:'흰 말이 달리는 날이에요. 오늘 끝낼 일 하나를 정하고 밀어붙여요.', a:'가장 미룬 일 하나 끝내기' },
    { n:'호랑이 달래는 아이', tr:'힘', el:1, mv:3, k:'부드러운 힘', rk:'자신감 부족',
      u:['다정함이 상대의 벽을 녹여요. 화내기보다 기다려 줘요.', '감정적인 소비만 다스리면 돈이 남아요.', '어려운 사람도 부드럽게 다루면 내 편이 돼요.', '나는 생각보다 강해요. 버텨 온 것만 봐도 그래요.'],
      r:['참기만 하다 터지기 쉬워요. 작게라도 먼저 말해요.', '불안해서 돈을 쓰고 있어요. 마음부터 달래요.', '내 실력을 스스로 낮춰 보고 있어요.', '두려움이 커 보이는 건 가까이 있어서예요. 한 걸음 물러서 봐요.'],
      d:'맨손으로 호랑이를 쓰다듬는 날이에요. 화나는 일엔 부드럽게 웃어 넘겨요.', a:'깊게 숨 세 번 쉬고 대답하기' },
    { n:'등불 든 산신', tr:'은둔자', el:2, mv:1, k:'성찰과 홀로서기', rk:'고립',
      u:['혼자만의 시간이 관계를 더 깊게 해요. 조급해하지 마요.', '지금은 쓰기보다 살필 때예요. 지출을 한 번 정리해요.', '혼자 파고드는 일에서 실력이 쌓여요.', '등불은 내 손에 있어요. 조용히 걸으면 길이 보여요.'],
      r:['마음을 닫고 숨어 있어요. 작은 연락부터 다시 시작해요.', '혼자 판단하다 손해 보기 쉬워요. 한 사람에게만 물어봐요.', '고립돼서 일이 막혀 있어요. 도움을 청해도 괜찮아요.', '너무 오래 혼자 있었어요. 밖으로 한 번 나가 봐요.'],
      d:'눈 덮인 산길에 등불을 드는 날이에요. 혼자 조용히 생각할 시간을 가져요.', a:'휴대폰 없이 10분 걷기' },
    { n:'물레방아', tr:'운명의 수레바퀴', el:0, mv:2, k:'흐름이 바뀜', rk:'엇박자',
      u:['인연의 바퀴가 돌기 시작해요. 우연한 만남을 흘려보내지 마요.', '돈 흐름이 바뀌는 때예요. 들어오는 쪽으로 돌고 있어요.', '판이 바뀌어요. 변화에 올라타면 위로 올라가요.', '돌고 돌아 좋은 쪽으로 오고 있어요.'],
      r:['타이밍이 자꾸 엇갈려요. 억지로 맞추지 말고 기다려요.', '오르내림이 커요. 큰돈은 잠시 묶어 두세요.', '내 힘으로 안 되는 변화예요. 할 수 있는 것만 챙겨요.', '같은 실수가 돌아오고 있어요. 고리를 끊을 때예요.'],
      d:'별이 물레방아를 돌리는 날이에요. 뜻밖의 기회를 놓치지 말아요.', a:'오늘 들어온 제안에 바로 답하기' },
    { n:'저울 든 판관', tr:'정의', el:3, mv:3, k:'균형과 공정', rk:'불균형',
      u:['주고받는 균형이 맞을 때 관계가 편해져요.', '계약서와 숫자를 꼼꼼히 보면 손해가 없어요.', '한 만큼 평가받는 때예요. 기록을 남겨 두세요.', '공정하게 따져 보면 답이 나와요. 장단점을 적어 봐요.'],
      r:['한쪽만 애쓰고 있어요. 서운한 걸 말로 꺼내요.', '불리한 조건을 그냥 넘기고 있어요. 다시 읽어 봐요.', '억울한 평가를 받을 수 있어요. 증거를 챙겨요.', '스스로에게 너무 엄격해요. 저울을 조금 내 쪽으로 기울여요.'],
      d:'금저울이 반듯한 날이에요. 미뤄 둔 정산이나 약속을 정리해요.', a:'빌리고 빌려준 것 정리하기' },
    { n:'거꾸로 본 세상', tr:'매달린 사람', el:4, mv:1, k:'멈춤과 새 시각', rk:'헛된 희생',
      u:['지금은 기다림이 사랑이에요. 다른 눈으로 상대를 봐요.', '당장 움직이지 말고 지켜보세요. 멈춤이 돈을 지켜요.', '일이 멈춘 듯해도 생각이 자라는 중이에요.', '거꾸로 보면 다른 길이 보여요. 반대 입장에서 생각해 봐요.'],
      r:['혼자만 희생하고 있어요. 그 마음을 알아주길 기다리지 마요.', '손해 보는 줄 알면서 버티고 있어요. 끊을 때예요.', '의미 없는 기다림이 길어지고 있어요.', '멈춰 있는 이유를 스스로에게 물어봐요.'],
      d:'버드나무에 거꾸로 매달려 웃는 날이에요. 반대로 생각해 보면 답이 나와요.', a:'평소와 반대로 해 보기 하나' },
    { n:'강을 건너는 배', tr:'죽음', el:4, mv:2, k:'끝과 새 시작', rk:'놓지 못함',
      u:['지난 관계를 정리해야 새 인연이 와요. 끝은 시작이에요.', '오래된 돈 습관을 끊으면 새 길이 열려요.', '한 단계가 끝나요. 다음 장으로 넘어갈 준비를 해요.', '끝내야 할 것을 끝내면 마음이 가벼워져요.'],
      r:['끝난 마음을 붙잡고 있어요. 놓아야 다시 채워져요.', '안 되는 걸 알면서 계속 붓고 있어요.', '바뀌어야 할 때 버티고 있어요. 변화가 더 무서워 보일 뿐이에요.', '미련이 발목을 잡고 있어요. 하나만 정리해 봐요.'],
      d:'동틀 녘 나룻배가 강을 건너는 날이에요. 안 쓰는 물건 하나를 정리해요.', a:'안 쓰는 것 하나 버리기' },
    { n:'두 그릇 선녀', tr:'절제', el:2, mv:3, k:'조화와 절제', rk:'과함',
      u:['서로 맞춰 가는 중이에요. 천천히 섞이면 오래가요.', '아끼고 쓰는 균형이 맞아요. 지금 리듬을 지켜요.', '사람과 일 사이를 잘 잇는 역할이 빛나요.', '너무 많지도 적지도 않게, 중간을 찾으면 풀려요.'],
      r:['한쪽으로 기운 관계예요. 서로의 속도를 맞춰요.', '과식·과소비처럼 넘치는 게 문제예요.', '일을 너무 많이 벌였어요. 하나는 내려놓아요.', '극단을 오가고 있어요. 중간 지점을 찾아요.'],
      d:'은하수 물을 두 그릇에 나눠 담는 날이에요. 무리하지 말고 쉬어 가요.', a:'물 한 잔 천천히 마시기' },
    { n:'금사슬 도깨비', tr:'악마', el:2, mv:1, k:'유혹과 집착', rk:'벗어남',
      u:['강하게 끌리지만 휘둘리기 쉬운 인연이에요. 내 중심을 지켜요.', '쉽게 버는 돈 이야기는 사슬이 돼요. 조심해요.', '보상에 묶여 있어요. 진짜 원하는 걸 떠올려 봐요.', '나를 묶는 습관이 보여요. 사슬은 생각보다 느슨해요.'],
      r:['나를 힘들게 하던 관계에서 벗어날 힘이 생겨요.', '빚이나 나쁜 습관을 끊기 좋은 때예요.', '나를 묶던 조건에서 풀려나요.', '사슬을 벗을 때예요. 하나만 끊어도 숨이 트여요.'],
      d:'금사슬이 느슨해지는 날이에요. 끊고 싶던 습관 하나를 오늘만 쉬어 봐요.', a:'야식·충동구매 하루 쉬기' },
    { n:'벼락 맞은 누각', tr:'탑', el:1, mv:2, k:'갑작스러운 변화', rk:'미뤄진 무너짐',
      u:['감춰 둔 게 드러나요. 흔들려도 진짜가 남아요.', '예상 못 한 지출이 생기기 쉬워요. 비상금을 챙겨요.', '판이 갑자기 바뀌어요. 놀라되 금방 다시 세울 수 있어요.', '무너지는 건 원래 약했던 부분이에요. 다시 쌓으면 더 단단해져요.'],
      r:['터질 듯한 갈등을 덮어 두고 있어요. 작게 먼저 풀어요.', '위험 신호를 모른 척하고 있어요. 지금 손보면 작게 끝나요.', '바꿔야 할 걸 미루고 있어요.', '무너지기 전에 스스로 고치는 게 덜 아파요.'],
      d:'번개가 누각을 비추는 날이에요. 놀라는 일이 있어도 금방 지나가요.', a:'중요한 파일·사진 백업하기' },
    { n:'은하수 물 긷는 선녀', tr:'별', el:4, mv:0, k:'희망과 회복', rk:'잃은 희망',
      u:['상처가 아물고 새 마음이 자라요. 희망을 가져도 돼요.', '조금씩 회복되는 흐름이에요. 작은 저축부터 시작해요.', '꿈꾸던 일에 빛이 비쳐요. 계획을 꺼내 봐요.', '힘든 시간이 지나가고 있어요. 별은 늘 떠 있었어요.'],
      r:['기대를 너무 낮춰 버렸어요. 다시 바라도 괜찮아요.', '돈 걱정에 지쳐 있어요. 하나씩 정리하면 보여요.', '의욕이 바닥이에요. 작은 성공 하나로 시작해요.', '희망이 안 보이는 건 잠시 구름이 낀 거예요.'],
      d:'별 아래 맑은 물을 긷는 날이에요. 바라는 걸 하나 소리 내어 말해 봐요.', a:'바라는 일 한 줄 적어 두기' },
    { n:'달밤의 여우', tr:'달', el:4, mv:1, k:'흐릿함과 불안', rk:'안개가 걷힘',
      u:['상대 마음이 잘 안 보여요. 짐작보다 확인이 먼저예요.', '정보가 흐려요. 확실해질 때까지 큰돈은 미뤄요.', '보이지 않는 경쟁이나 오해가 있어요. 기록을 남겨요.', '불안이 그림자를 크게 만들어요. 아침이 오면 작아져요.'],
      r:['오해가 풀리고 진심이 보이기 시작해요.', '숨은 비용이 드러나요. 지금 고치면 돼요.', '헷갈리던 상황이 정리돼요.', '안개가 걷히고 있어요. 조금만 더 기다려요.'],
      d:'달빛 갈림길에 여우가 지나가는 날이에요. 헷갈리면 큰 결정은 내일로 미뤄요.', a:'걱정 하나를 종이에 적고 접어 두기' },
    { n:'해를 품은 아이', tr:'태양', el:1, mv:3, k:'기쁨과 성공', rk:'잠시 흐림',
      u:['밝고 솔직한 사랑이에요. 마음껏 표현해도 좋아요.', '노력한 만큼 결과가 환하게 돌아와요.', '내가 빛나는 때예요. 앞에 나서 보여 주세요.', '좋은 쪽으로 풀려요. 웃는 얼굴이 운을 불러요.'],
      r:['잠깐 구름이 끼었을 뿐이에요. 다정함은 그대로예요.', '기대보다 조금 늦게 들어와요. 조급해하지 마요.', '성과가 가려져 있어요. 스스로 먼저 알려요.', '기쁨을 미루고 있어요. 오늘 작은 즐거움 하나를 허락해요.'],
      d:'해바라기처럼 환한 날이에요. 좋아하는 사람과 웃을 일을 만들어요.', a:'햇볕 아래 5분 서 있기' },
    { n:'깨우는 봉황', tr:'심판', el:3, mv:2, k:'깨어남과 부름', rk:'망설임',
      u:['지난 인연에서 배운 것이 새 사랑을 불러요. 다시 연락이 올 수도 있어요.', '예전에 해 둔 일이 돈으로 돌아와요.', '새로운 부름이 와요. 오래 미룬 결정을 할 때예요.', '이제 깨어날 때예요. 스스로에게 두 번째 기회를 줘요.'],
      r:['과거에 붙잡혀 지금을 못 보고 있어요.', '지난 실수가 두려워 기회를 흘려보내요.', '부름이 왔는데 망설이고 있어요.', '스스로를 너무 엄하게 심판하고 있어요. 용서도 필요해요.'],
      d:'봉황의 울음에 잠이 깨는 날이에요. 미뤄 둔 연락 하나에 답장해요.', a:'미룬 답장 하나 보내기' },
    { n:'사방신의 원', tr:'세계', el:2, mv:3, k:'완성과 마무리', rk:'끝맺음 전',
      u:['한 바퀴를 돌아 완성되는 인연이에요. 다음 약속을 잡아도 좋아요.', '목표한 돈이 모여요. 한 단계를 마무리해요.', '일을 멋지게 매듭지어요. 다음 무대가 기다려요.', '여기까지 잘 왔어요. 이제 매듭을 짓고 축하할 때예요.'],
      r:['거의 다 왔는데 마지막 한 걸음이 남았어요.', '마무리가 덜 돼서 돈이 새요. 남은 정산을 챙겨요.', '끝맺음이 늦어지고 있어요. 작은 부분부터 닫아요.', '완벽을 기다리다 끝을 못 내고 있어요.'],
      d:'청룡·백호·주작·현무가 둘러싼 날이에요. 하나를 끝까지 마무리해 봐요.', a:'끝낸 일에 스스로 칭찬하기' }
  ];
  var SPECIAL = { 10:1, 17:1, 19:1, 21:1 };
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var EL_N = ['나무', '불', '흙', '쇠', '물'];
  /* 고민 4갈래 · 자리 이름 */
  var TOPIC = {
    love:{ n:'연애 · 그 사람 마음', s:'연애', ix:0, pos:['내 마음', '그 사람 마음', '우리 앞날'], rep:'love' },
    money:{ n:'재물 · 돈의 흐름', s:'재물', ix:1, pos:['지나온 돈길', '지금 돈의 흐름', '들어올 길'], rep:'money' },
    work:{ n:'일 · 진로', s:'일', ix:2, pos:['지나온 일', '지금 자리', '다가올 일'], rep:'y2027' },
    now:{ n:'지금 고민', s:'고민', ix:3, pos:['지나온 일', '지금', '다가올 일'], rep:'one' }
  };
  /* ---------- 세 장을 잇는 흐름 ---------- */
  var MV = [['시작', '시작'], ['멈춤', '멈춤'], ['전환', '전환'], ['완성', '완성']];
  /* [지금 움직임][다가올 움직임] */
  var MVT = [
    ['막 움직이기 시작한 일이 또 다른 시작을 불러요. 첫걸음이 생각보다 멀리 이어져요.', '시작은 했는데 곧 한 번 숨 고를 때가 와요. 멈춤은 실패가 아니라 정비예요.', '시작한 일이 방향을 한 번 틀어요. 처음 계획보다 나은 쪽으로 바뀌어요.', '시작한 일이 열매를 맺는 모양이에요. 지금 마음을 끝까지 가져가요.'],
    ['지금 붙잡힌 일이 곧 풀리는 모양이에요. 멈춘 동안 준비한 게 힘이 돼요.', '조금 더 기다려야 하는 흐름이에요. 서두르면 오히려 늦어져요.', '오래 멈춰 있던 일이 한 번에 뒤집혀요. 그 순간을 놓치지 마요.', '기다림 끝에 매듭이 지어져요. 조용히 버틴 쪽이 이겨요.'],
    ['큰 변화가 지나가고 새 판이 열려요. 바뀐 자리에서 다시 시작하면 돼요.', '변화 뒤에 숨 고를 시간이 와요. 급하게 다음을 정하지 마요.', '변화가 한 번 더 이어져요. 흔들려도 중심만 지키면 돼요.', '흔들림 끝에 제자리를 찾아요. 바뀐 모습이 더 잘 맞아요.'],
    ['한 단계가 끝나고 새 이야기가 시작돼요. 다음 장을 기대해도 좋아요.', '이룬 것을 지키며 쉬어 갈 때예요. 욕심보다 정리가 먼저예요.', '이룬 자리에서 한 번 더 움직일 일이 생겨요. 안주하지 마요.', '좋은 흐름이 이어져요. 지금처럼만 하면 돼요.']];
  function jo(w, a, b){ var c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); }
  function flow(cards, topic){
    var T = TOPIC[topic] || TOPIC.now, c = cards.map(function(x){ return DECK[x.i]; }), P = T.pos, out = [];
    if (cards.length === 1){ var d = c[0]; return [cards[0].rv ? '거꾸로 선 ' + jo(d.n, '은', '는') + ' ‘' + d.rk + '’ 쪽을 비춰요. ' + d.r[T.ix] : d.u[T.ix]]; }
    out.push(P[0] + '에는 ' + c[0].n + (cards[0].rv ? '(거꾸로)' : '') + ', ' + P[1] + '에는 ' + c[1].n + (cards[1].rv ? '(거꾸로)' : '') + ', ' + P[2] + '에는 ' + jo(c[2].n, '이', '가') + (cards[2].rv ? ' 거꾸로' : '') + ' 놓였어요.');
    out.push(MVT[c[1].mv][c[2].mv]);
    var e1 = c[1].el, e2 = c[2].el;
    out.push(e1 === e2 ? jo(P[1], '과', '와') + ' ' + jo(P[2], '이', '가') + ' 같은 ' + EL_N[e1] + ' 기운이라 이 흐름이 더 또렷해요.'
      : (e1 + 1) % 5 === e2 ? P[1] + '의 ' + EL_N[e1] + ' 기운이 ' + P[2] + '의 ' + EL_N[e2] + ' 기운을 밀어줘요. 흐름이 자연스럽게 이어져요.'
      : (e1 + 2) % 5 === e2 ? P[1] + '의 ' + EL_N[e1] + ' 기운과 ' + P[2] + '의 ' + EL_N[e2] + ' 기운이 부딪혀요. 그 사이에서 하나를 골라야 하는 순간이 와요.'
      : (e2 + 1) % 5 === e1 ? P[2] + '의 기운이 ' + jo(P[1], '을', '를') + ' 뒷받침해요. 지금 애쓰는 만큼 뒤에서 힘이 붙어요.'
      : P[2] + '의 기운이 ' + jo(P[1], '을', '를') + ' 누르려 해요. 지금 방식을 조금 바꾸면 덜 부딪혀요.');
    var rv = cards.map(function(x, i){ return x.rv ? i : -1; }).filter(function(i){ return i > -1; });
    out.push(!rv.length ? '세 장 모두 바로 섰어요. 마음먹은 대로 밀고 나가도 좋은 판이에요.'
      : rv.length === 1 ? P[rv[0]] + ' 자리의 카드가 거꾸로 섰어요. 이번 고민에서 막힌 곳은 바로 거기예요.'
      : '거꾸로 선 카드가 ' + rv.length + '장이에요. 지금은 속도를 줄이고 살필 때예요.');
    return out;
  }
  function line(x, topic){ var d = DECK[x.i], T = TOPIC[topic] || TOPIC.now; return x.rv ? d.r[T.ix] : d.u[T.ix]; }

  /* ---------- 진동 · 소리 ---------- */
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hapEl = null;
  /* 안드로이드 = navigator.vibrate. 아이폰 사파리(18 이상)는 진동 API가 없어서, 숨긴 스위치 체크박스를 눌러 짧은 '톡'을 낸다 */
  function hap(p){
    try {
      if (navigator.vibrate){ navigator.vibrate(p); return; }
      if (!/iP(hone|ad|od)/.test(navigator.userAgent)) return;
      if (!hapEl){ hapEl = document.createElement('label'); hapEl.setAttribute('aria-hidden', 'true'); hapEl.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        hapEl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(hapEl); }
      hapEl.click();
    } catch(e){}
  }
  var SND = { on:false, ac:null };
  try { SND.on = localStorage.getItem('v2_tsnd') === '1'; } catch(e){}
  function ac(){ if (!SND.ac){ var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; SND.ac = new A(); } if (SND.ac.state === 'suspended') SND.ac.resume(); return SND.ac; }
  function noise(a, dur, f0, f1, vol, q){
    var n = a.createBufferSource(), b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = b; var f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, a.currentTime); f.frequency.exponentialRampToValueAtTime(f1, a.currentTime + dur);
    var g = a.createGain(); g.gain.value = vol; n.connect(f); f.connect(g); g.connect(a.destination); n.start();
  }
  function tone(a, fr, dur, vol, type, at){
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  function snd(k){
    if (!SND.on) return; var a = ac(); if (!a) return;
    try {
      if (k === 'tick') noise(a, .03, 3200, 2400, .25, 4);
      else if (k === 'swish') noise(a, .16, 900, 3800, .35, .8);
      else if (k === 'thud'){ noise(a, .09, 500, 160, .6, 1); tone(a, 90, .12, .25, 'sine'); }
      else if (k === 'whoosh') noise(a, .38, 300, 2600, .4, .7);
      else if (k === 'charge') tone(a, 330, .5, .05, 'triangle');
      else if (k === 'flip'){ noise(a, .07, 2000, 900, .3, 2); tone(a, 880, .9, .08, 'sine', .02); tone(a, 1320, .7, .05, 'sine', .06); }
      else if (k === 'bell'){ [660, 990, 1320, 1760].forEach(function(f, i){ tone(a, f, 1.6 - i * .2, .07, 'sine', i * .07); }); }
    } catch(e){}
  }
  function setSound(on){ SND.on = !!on; try { localStorage.setItem('v2_tsnd', on ? '1' : '0'); } catch(e){} if (on){ ac(); snd('bell'); } }

  /* ---------- 카드 앞면(그림이 오기 전 임시) ---------- */
  var TAROT_IMG = true;    /* 카드 그림(GPT-Image-2.6 Sunburst, src/img/tarot-00.webp~21 · tarot-back.webp)이 들어오면 true */
  var IMGQ = '?v=1213t';
  var EL_COL = ['#8FDCC1', '#F08C98', '#F3CB72', '#EDEAF7', '#9DB8F5'];
  function glyph(i){
    /* 오행 색 원 + 카드 번호마다 다른 별 무늬(한자 없이) */
    var pts = 3 + (i % 5), r1 = 22, r2 = 9 + (i % 3) * 3, p = '';
    for (var k = 0; k < pts * 2; k++){ var a = Math.PI * k / pts - Math.PI / 2, rr = k % 2 ? r2 : r1; p += (k ? 'L' : 'M') + (40 + rr * Math.cos(a)).toFixed(1) + ' ' + (40 + rr * Math.sin(a)).toFixed(1); }
    return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/><circle cx="40" cy="40" r="27" fill="none" stroke="currentColor" stroke-width=".6" stroke-dasharray="2 3" opacity=".6"/><path d="' + p + 'Z" fill="currentColor" opacity=".9"/><circle cx="40" cy="40" r="4" fill="#1B1226"/></svg>';
  }
  function face(i){
    var d = DECK[i];
    if (TAROT_IMG) return '<span class="tfa img" style="--ec:' + EL_COL[d.el] + '"><img draggable="false" src="/img/tarot-' + (i < 10 ? '0' : '') + i + '.webp' + IMGQ + '" alt="" loading="lazy" decoding="async"><em>' + ROMAN[i] + '</em><b>' + d.n + '</b></span>';
    return '<span class="tfa" style="--ec:' + EL_COL[d.el] + '"><em>' + ROMAN[i] + '</em>' + glyph(i) + '<b>' + d.n + '</b><small>' + d.tr + '</small></span>';
  }
  function backHTML(kind){
    if (TAROT_IMG) return '<span class="tbk img' + (kind === 'uni' ? ' uni' : '') + '"><img draggable="false" src="/img/tarot-back.webp' + IMGQ + '" alt="" decoding="async"></span>';
    return '<span class="tbk ' + (kind === 'uni' ? 'uni' : '') + '"><i></i></span>';
  }

  /* ---------- 카드 테이블(게임) ----------
     opts: { n:1|3, back:'uni'|'reader', pos:[자리 이름], done:function(cards), say:function(text) } */
  var W = 92, H = 152;   /* 카드 기본 크기(뒤집을 때 1배) */
  function rnd(){ try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch(e){ return Math.random(); } }
  function perm(n){ var a = []; for (var i = 0; i < n; i++) a.push(i); for (var j = n - 1; j > 0; j--){ var k = Math.floor(rnd() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function table(root, opts){
    var N = opts.n || 3, lite = document.documentElement.getAttribute('data-perf') === 'lite';
    var SH = N === 1 ? 400 : 420;   /* 무대 높이. 2026-12-22 소율 '판이 너무 커서 화면이 안 밀림' → 낮추고, 뒤집을 땐 RH 로 더 줄인다 */
    var RH = N === 1 ? 366 : 316;
    var st = document.createElement('div'); st.className = 'tt'; st.style.height = SH + 'px';
    st.innerHTML = '<div class="tthint" aria-live="polite"></div><svg class="ttg" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="72" class="g0"/><circle cx="80" cy="80" r="72" class="g1"/></svg>' +
      '<div class="ttslots"></div><div class="ttcards"></div><button type="button" class="ttskip" hidden>바로 고르기</button><button type="button" class="ttgo" hidden>' + (N === 1 ? '카드 풀이 보기' : '세 장 풀이 보기') + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>';
    root.appendChild(st);
    var hint = st.querySelector('.tthint'), gauge = st.querySelector('.ttg'), g1 = gauge.querySelector('.g1'), cardsBox = st.querySelector('.ttcards'), slotsBox = st.querySelector('.ttslots');
    var CN = 22, els = [], state = { ph:'', order:perm(CN), picked:[], phi:0, v:0, focus:-1 };
    var cx = function(){ return st.clientWidth / 2; };
    var DY = N === 1 ? 170 : 150;   /* 더미 중심 높이 */
    function T(el, x, y, r, s, z){ el.style.transform = 'translate(' + (cx() + x - W / 2).toFixed(1) + 'px,' + (y - H / 2).toFixed(1) + 'px) rotate(' + (r || 0).toFixed(2) + 'deg) scale(' + (s || 1) + ')'; if (z != null) el.style.zIndex = z; }
    for (var i = 0; i < CN; i++){
      var c = document.createElement('button'); c.type = 'button'; c.className = 'tc'; c.tabIndex = -1; c.setAttribute('aria-label', '카드');
      c.innerHTML = '<span class="tci"><span class="tcb">' + backHTML(opts.back) + '</span><span class="tcf"></span></span>';
      cardsBox.appendChild(c); els.push(c);
    }
    function say(t){ hint.innerHTML = t; hint.classList.remove('pop'); void hint.offsetWidth; hint.classList.add('pop'); }
    function deck(spread){ els.forEach(function(e, k){ if (e.dataset.gone) return; T(e, k * .25 - 3 + (spread ? (rnd() - .5) * 8 : 0), DY - k * .5, spread ? (rnd() - .5) * 6 : (k % 3 - 1) * .8, .7, k); }); }

    /* 1. 섞기: 꾹 누르고 있는 동안 카드가 손 아래에서 휘저어진다. 게이지가 차면 착 모인다 */
    var gv = 0, holding = false, hx = 0, hy = DY, lastT = 0, tickAt = 0, mixT = 0, raf = 0;
    function gaugeSet(v){ g1.style.strokeDashoffset = (452 * (1 - v)).toFixed(1); }
    function scatter(){
      var R = 105;
      els.forEach(function(e, k){ var a = rnd() * 6.283, d = R * Math.sqrt(rnd());
        e.style.transitionDuration = '.34s'; T(e, hx + Math.cos(a) * d, Math.max(70, Math.min(SH - 90, hy + Math.sin(a) * d * .8)), (rnd() - .5) * 70, .7, Math.floor(rnd() * 30)); });
    }
    function shuffleLoop(t){
      if (state.ph !== 'shuffle') return;
      var dt = lastT ? Math.min(60, t - lastT) : 16; lastT = t;
      if (holding){ gv = Math.min(1, gv + dt / 1900); if (t - mixT > 170){ mixT = t; scatter(); snd('swish'); }
        var gap = 260 - gv * 190; if (t - tickAt > gap){ tickAt = t; hap(gv > .8 ? 14 : 8); } }
      gaugeSet(gv);
      if (gv >= 1){ gather(true); return; }
      raf = requestAnimationFrame(shuffleLoop);
    }
    function gather(done){
      holding = false; state.order = perm(CN);
      els.forEach(function(e){ e.style.transitionDuration = '.42s'; }); deck(false);
      hap(done ? [20, 40, 30] : 18); snd('thud');
      if (done){ state.ph = 'gathered'; gauge.classList.add('full'); say('잘 섞였어요.'); setTimeout(function(){ gauge.classList.remove('on', 'full'); startCut(); }, 650); }
    }
    function startShuffle(){
      state.ph = 'shuffle'; deck(false); gauge.classList.add('on'); gaugeSet(0);
      say(N === 1 ? '마음속으로 오늘을 떠올리고<br><b>카드 더미를 꾹 누르고 있어요</b>' : '고민을 떠올리며<br><b>카드 더미를 꾹 누르고 있어요</b>');
      raf = requestAnimationFrame(shuffleLoop);
    }
    /* 2. 떼기: 옆으로 밀면 세 묶음, 끌리는 묶음을 누르면 위로 */
    var piles = null;
    function startCut(){
      state.ph = 'cut'; say('더미를 <b>옆으로 쓱 밀어</b> 세 묶음으로 나눠요');
      st.classList.add('cutting');
    }
    function splitPiles(){
      if (piles) return; state.ph = 'cutpick'; piles = [[], [], []];
      els.forEach(function(e, k){ var p = k < 7 ? 0 : k < 15 ? 1 : 2; piles[p].push(e); e.dataset.p = p; e.style.transitionDuration = '.45s'; e.style.transitionDelay = (p * .06) + 's';
        T(e, (p - 1) * (N === 1 ? 92 : 100) + (k % 7) * .3, DY - (k % 8) * .6, (p - 1) * 4, .62, k); });
      setTimeout(function(){ els.forEach(function(e){ e.style.transitionDelay = ''; }); }, 600);
      hap([10, 50, 10]); snd('swish'); say('<b>끌리는 묶음 하나</b>를 눌러요');
    }
    function pickPile(p){
      if (state.ph !== 'cutpick') return; state.ph = 'cutdone'; st.classList.remove('cutting');
      piles[p].forEach(function(e, k){ e.style.transitionDuration = '.3s'; T(e, (p - 1) * (N === 1 ? 92 : 100), DY - 40 - k * .6, 0, .7, 100 + k); });
      hap(16); snd('tick');
      setTimeout(function(){ var top = piles[p], rest = piles.filter(function(x, j){ return j !== p; }); var all = rest[0].concat(rest[1]).concat(top);
        all.forEach(function(e, k){ e.style.transitionDuration = '.4s'; T(e, k * .25 - 3, DY - k * .5, 0, .7, k); });
        state.bottom = state.order[0];   /* 맨 아래 카드 = 그림자 카드(깊은 풀이에서 공개) */
        hap(20); snd('thud'); setTimeout(startFan, 500); }, 380);
    }
    /* 3. 부채: 22장을 부채꼴로 펼치고, 좌우로 밀어 훑는다 */
    var PIV = { y:0, R:0 }, STEP = 7.4;
    function fanGeom(){ PIV.R = Math.min(380, st.clientWidth * .9); PIV.y = (N === 1 ? 150 : 140) + PIV.R; }
    function live(){ return els.filter(function(e){ return !e.dataset.gone; }); }
    function fanLayout(instant){
      var L = live(), n = L.length, span = (n - 1) * STEP, best = 99, fi = -1;
      L.forEach(function(e, k){ var a = Math.abs(-span / 2 + k * STEP + state.phi); if (a < best){ best = a; fi = k; } });
      L.forEach(function(e, k){ var th = -span / 2 + k * STEP + state.phi, rad = th * Math.PI / 180;
        if (instant) e.style.transitionDuration = '0s';
        T(e, Math.sin(rad) * PIV.R, PIV.y - Math.cos(rad) * PIV.R, th, .66, 20 + k);
        e.style.opacity = Math.abs(th) > 64 ? '0' : '1';
      });
      if (fi !== state.focus){ if (state.focus !== -1 && state.ph === 'fan'){ hap(4); snd('tick'); } state.focus = fi; }
    }
    function clampPhi(){ var n = live().length, lim = Math.max(0, (n - 1) * STEP / 2 - 20); state.phi = Math.max(-lim, Math.min(lim, state.phi)); }
    function startFan(){
      fanGeom(); state.ph = 'fan'; st.classList.add('fanning');
      var L = live(); state.phi = (L.length - 1) * STEP / 2; /* 오른쪽 끝에 모였다가 펼쳐짐 */
      L.forEach(function(e){ e.style.transitionDuration = '0s'; }); fanLayout(true);
      void st.offsetWidth;
      L.forEach(function(e, k){ e.style.transitionDuration = '.55s'; e.style.transitionDelay = (k * .018) + 's'; });
      state.phi = 0; fanLayout(); snd('whoosh'); hap([6, 30, 6, 30, 6]);
      setTimeout(function(){ L.forEach(function(e){ e.style.transitionDelay = ''; }); }, 1000);
      slotsBox.innerHTML = (opts.pos || []).slice(0, N).map(function(t, k){ return '<span class="tsl" style="--k:' + k + '"><i>' + (k + 1) + '</i><small>' + t + '</small></span>'; }).join('');
      layoutSlots();
      say(N === 1 ? '밀어서 훑고 <b>끌리는 한 장</b>을 눌러요' : '밀어서 훑고 <b>끌리는 세 장</b>을 골라요');
    }
    function slotXY(k){ var gap = N === 1 ? 0 : 104; return { x:(k - (N - 1) / 2) * gap, y:SH - 72 }; }
    function layoutSlots(){ slotsBox.querySelectorAll('.tsl').forEach(function(s, k){ var p = slotXY(k); s.style.transform = 'translate(' + (cx() + p.x - 34).toFixed(1) + 'px,' + (p.y - 50) + 'px)'; }); }
    /* 4. 고르기 */
    function pick(e){
      if (state.ph !== 'fan' || e.dataset.gone) return;
      var k = state.picked.length; if (k >= N) return;
      var L = live(), idx = L.indexOf(e), ci = state.order[els.indexOf(e)];
      var card = { i:ci, rv:rnd() < .3 };
      e.dataset.gone = 1; e.classList.add('chosen'); state.picked.push(card); e.dataset.slot = k;
      e.querySelector('.tcf').innerHTML = face(ci); if (card.rv) e.classList.add('trv');
      var p = slotXY(k), r0 = e.getBoundingClientRect();
      var start = getComputedStyle(e).transform, lift = !RM && !lite && typeof e.animate === 'function';
      e.style.transitionDelay = '';
      e.style.transitionDuration = lift || RM ? '0s' : '.6s';
      T(e, p.x, p.y, 0, .45, 200 + k);
      if (lift){
        e.animate([
          { transform:start, easing:'ease-out' },
          { transform:'translateY(-32px) ' + start, offset:.25, easing:'ease-in-out' },
          { transform:e.style.transform }
        ], { duration:600 });
      }
      trail(r0, e); hap([14, 30, 22]); snd('whoosh');
      var s = slotsBox.children[k]; if (s) s.classList.add('got');
      if (idx > -1 && idx < L.length / 2) state.phi += STEP / 2; else state.phi -= STEP / 2;
      clampPhi(); setTimeout(fanLayout, 60);
      if (state.picked.length === N) setTimeout(startReveal, 750);
      else say('<b>' + (N - state.picked.length) + '장</b> 더 골라요');
    }
    function trail(r0, e){
      if (RM || lite) return;
      var t0 = performance.now(), sx = r0.left + r0.width / 2, sy = r0.top + r0.height / 2;
      (function f(t){ if (t - t0 > 560) return; var r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        var d = document.createElement('i'); d.className = 'ttr'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 700);
        requestAnimationFrame(f); })(t0);
    }
    /* 5. 뒤집기: 꾹 누르면 빛이 모이고, 손을 떼면 뒤집힌다 */
    var flipped = 0;
    function revXY(k){ if (N === 1) return { x:0, y:174, s:1.45 }; var gap = Math.min(108, (st.clientWidth - 24) / 3); return { x:(k - 1) * gap, y:148, s:Math.min(1.05, (gap - 10) / W) }; }
    function startReveal(){
      state.ph = 'reveal'; st.classList.remove('fanning'); st.classList.add('revealing'); st.style.height = RH + 'px'; slotsBox.classList.add('off');
      els.forEach(function(e){ if (!e.classList.contains('chosen')){ e.style.transitionDuration = '.6s'; e.style.opacity = '0'; var m = e.style.transform.match(/translate\(([-\d.]+)px,([-\d.]+)px\)/); e.style.transform = 'translate(' + (m ? m[1] : 0) + 'px,' + (SH + 40) + 'px) scale(.5)'; e.style.pointerEvents = 'none'; } });
      var ch = els.filter(function(e){ return e.classList.contains('chosen'); }).sort(function(a, b){ return a.dataset.slot - b.dataset.slot; });
      ch.forEach(function(e, k){ var p = revXY(k); e.style.transitionDuration = '.7s'; e.style.transitionDelay = (k * .08) + 's'; T(e, p.x, p.y, 0, p.s, 300 + k); e.tabIndex = 0; e.setAttribute('aria-label', (opts.pos ? opts.pos[k] + ' 카드 ' : '') + '뒤집기'); });
      setTimeout(function(){ ch.forEach(function(e){ e.style.transitionDelay = ''; }); }, 900);
      snd('swish'); say(N === 1 ? '카드를 <b>꾹 눌렀다가 떼면</b> 뒤집혀요' : '한 장씩 <b>꾹 눌렀다가 떼면</b> 뒤집혀요');
      if (RM) setTimeout(function(){ ch.forEach(function(e){ doFlip(e, true); }); }, 300);
    }
    function charge(e){
      if (state.ph !== 'reveal' || e.classList.contains('up') || e.dataset.chg) return;
      e.dataset.chg = 1; e.classList.add('chg'); e.dataset.t0 = Date.now(); snd('charge'); hap(8);
      var n = 0; e._ct = setInterval(function(){ n++; hap(6 + n * 4); if (n >= 3) clearInterval(e._ct); }, 190);
    }
    function release(e){
      if (!e.dataset.chg || e.classList.contains('up')) return;
      var wait = Math.max(0, 600 - (Date.now() - (+e.dataset.t0 || 0)));
      setTimeout(function(){ doFlip(e); }, wait);
    }
    function doFlip(e, quiet){
      if (e.classList.contains('up')) return; clearInterval(e._ct);
      e.classList.remove('chg'); e.classList.add('up'); flipped++;
      var k = +e.dataset.slot, card = state.picked[k], sp = SPECIAL[card.i];
      e.setAttribute('aria-label', (opts.pos ? opts.pos[k] + ': ' : '') + DECK[card.i].n + (card.rv ? ' (거꾸로)' : ''));
      if (!quiet){
        setTimeout(function(){ var r = e.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, sp ? 34 : 18, sp ? 150 : 100); if (sp) e.classList.add('glory'); }, 260);
        hap(sp ? [30, 50, 60] : [18, 40, 26]); snd(sp ? 'bell' : 'flip');
      }
      if (opts.flip) opts.flip(k, card);
      if (flipped === N){ state.ph = 'done'; state.bottom = state.order[els.filter(function(x){ return !x.classList.contains('chosen'); }).map(function(x){ return els.indexOf(x); })[0]]; say(N === 1 ? '' : ''); hint.classList.add('off'); setTimeout(function(){ if (opts.done) opts.done(state.picked.slice(), state.bottom); if (opts.go && st.isConnected){ var go = st.querySelector('.ttgo'); go.hidden = false; go.onclick = opts.go; try { go.focus({ preventScroll:true }); } catch(e){} } }, quiet ? 0 : 900); }
    }
    function burst(x, y, n, dist){
      if (RM) return; if (lite) n = Math.ceil(n / 3);
      var C = ['#FFE6A8', '#F3CB72', '#FFF6D8', '#F7C6DA', '#C4E9F2', '#D9CBF8'];
      for (var i = 0; i < n; i++){ var e = document.createElement('i'), a = (i / n) * 6.283 + rnd() * .5, d = dist * (.55 + rnd() * .6), sz = 6 + rnd() * 9;
        e.className = 'fw'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = e.style.height = sz.toFixed(1) + 'px';
        e.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); e.style.setProperty('--dy', (Math.sin(a) * d).toFixed(1) + 'px');
        e.style.setProperty('--r', ((rnd() - .5) * 280).toFixed(0) + 'deg'); e.style.setProperty('--c', C[i % C.length]); e.style.setProperty('--t', (.75 + rnd() * .45).toFixed(2) + 's');
        document.body.appendChild(e); setTimeout(function(el){ return function(){ el.remove(); }; }(e), 1300); }
    }

    /* ---------- 손 입력 ---------- */
    var pd = null;
    var downPh = '', fanHandled = false;
    st.addEventListener('pointerdown', function(ev){
      var tc = ev.target.closest('.tc'); downPh = state.ph; fanHandled = false;
      if (state.ph === 'shuffle'){ if (!tc && !ev.target.closest('.ttg')) return; ev.preventDefault(); holding = true; setHand(ev); try { st.setPointerCapture(ev.pointerId); } catch(e){} hap(10); return; }
      pd = { x:ev.clientX, y:ev.clientY, t:Date.now(), tc:tc, phi:state.phi, lx:ev.clientX, lt:Date.now(), moved:false, id:ev.pointerId };
      if (state.ph === 'fan'){ state.v = 0; cancelAnimationFrame(raf); try { st.setPointerCapture(ev.pointerId); } catch(e){} }
      if (state.ph === 'reveal' && tc) charge(tc);
    });
    /* 꾹 섞는 동안 폰 브라우저의 '이미지 저장' 메뉴 · 글자 선택이 끼어들지 않게 */
    st.addEventListener('touchstart', function(ev){ if (state.ph === 'shuffle' && ev.target.closest('.tc') && ev.cancelable) ev.preventDefault(); }, { passive:false });
    st.addEventListener('contextmenu', function(ev){ ev.preventDefault(); });
    function setHand(ev){ var r = st.getBoundingClientRect(); hx = Math.max(-cx() + 60, Math.min(cx() - 60, ev.clientX - r.left - cx())); hy = ev.clientY - r.top; }
    st.addEventListener('pointermove', function(ev){
      if (state.ph === 'shuffle' && holding){ setHand(ev); return; }
      if (!pd) return; var dx = ev.clientX - pd.x, dy = ev.clientY - pd.y;
      if (Math.abs(dx) > 14 || Math.abs(dy) > 14) pd.moved = true;   /* 2026-12-20: 폰에서 살짝 밀린 탭도 '고르기'로 (8px이면 고르기가 안 먹어 멈춘 듯 보였음) */
      if (state.ph === 'cut' && Math.abs(dx) > 34){ pd = null; splitPiles(); return; }
      if (state.ph === 'fan'){
        if (dy < -46 && Math.abs(dx) < 40 && pd.tc && !pd.tc.dataset.gone){ var t = pd.tc; pd = null; fanHandled = true; pick(t); return; }
        var now = Date.now(), k = 180 / (Math.PI * PIV.R) * .9;
        state.v = (ev.clientX - pd.lx) * k / Math.max(1, now - pd.lt) * 16; pd.lx = ev.clientX; pd.lt = now;
        state.phi = pd.phi + dx * k; clampPhi(); live().forEach(function(e){ e.style.transitionDuration = '.08s'; }); fanLayout();
      }
    });
    function up(ev){
      if (state.ph === 'shuffle'){ if (holding){ holding = false; if (gv < 1){ gather(false); say('조금 더 섞어 볼까요?<br><b>다시 꾹 눌러요</b>'); } } return; }
      var p = pd; pd = null; if (!p) return;
      if (ev.type === 'pointercancel' && !p.tc) return;   /* 카드 밖을 위아래로 밀면 화면이 스크롤된다(판 조작 아님) */
      if (state.ph === 'cut' && !p.moved){ splitPiles(); return; }
      if (state.ph === 'cutpick'){ var tc = ev.target.closest && ev.target.closest('.tc'); if (!tc && p.tc) tc = p.tc; if (tc) pickPile(+tc.dataset.p); return; }
      if (state.ph === 'fan'){
        fanHandled = true;
        if (p.tc && (!p.moved || (Date.now() - p.t < 260 && Math.abs(ev.clientX - p.x) < 24))){ pick(p.tc); return; }
        /* 관성으로 조금 더 돌다 멈춤 */
        (function glide(){ state.v *= .92; state.phi += state.v; clampPhi(); live().forEach(function(e){ e.style.transitionDuration = '.08s'; }); fanLayout();
          if (Math.abs(state.v) > .05 && state.ph === 'fan') raf = requestAnimationFrame(glide); else live().forEach(function(e){ e.style.transitionDuration = ''; }); })();
        return;
      }
      if (state.ph === 'reveal' && p.tc) release(p.tc);
    }
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    /* 2026-12-20 소율 '타로하다가 멈춤' → 손 입력이 브라우저에 먹혀 pointerup 이 안 오는 폰이 있어, 눌림(click)으로도 같은 단계가 넘어가게 한다.
       단계마다 이미 한 번 된 동작은 상태 검사로 걸러져서 두 번 일어나지 않는다 */
    st.addEventListener('click', function(ev){
      var tc = ev.target.closest && ev.target.closest('.tc');
      if (state.ph !== downPh) return;   /* 앞 단계(꾹 섞기 등)에서 시작된 눌림이 다음 단계를 건너뛰게 하지 않는다 */
      if (state.ph === 'cut'){ splitPiles(); return; }
      if (!tc) return;
      if (state.ph === 'cutpick' && tc.dataset.p != null){ pickPile(+tc.dataset.p); return; }
      if (state.ph === 'fan' && !fanHandled && !tc.dataset.gone && !(pd && pd.moved)){ pick(tc); return; }
      if (state.ph === 'reveal' && tc.classList.contains('chosen') && !tc.classList.contains('up')){ charge(tc); release(tc); }
    });
    /* 멈춤 지킴이: 한 단계에서 12초 동안 아무 일이 없으면 다음에 할 일을 다시 크게 알려 주고, '바로 고르기'를 보여 준다 */
    var lastPh = '', idleT = 0;
    (function watch(){
      if (state.ph === 'x' || state.ph === 'done' || !st.isConnected) return;
      if (state.ph !== lastPh){ lastPh = state.ph; idleT = Date.now(); }
      else if (Date.now() - idleT > 12000){ idleT = Date.now();
        if (state.ph === 'shuffle' || state.ph === 'cut'){ skip.hidden = false; skip.classList.add('pulse'); }
        else if (state.ph === 'cutpick') pickPile(1);
        else if (state.ph === 'reveal') say('카드를 <b>톡 눌러도</b> 뒤집혀요'); }
      setTimeout(watch, 1000);
    })();
    st.addEventListener('keydown', function(ev){
      if (ev.key !== 'Enter' && ev.key !== ' ') return; var tc = ev.target.closest('.tc'); if (!tc) return; ev.preventDefault();
      if (state.ph === 'reveal'){ charge(tc); release(tc); }
    });
    var skip = st.querySelector('.ttskip');
    skip.onclick = function(){ if (state.ph === 'shuffle'){ gv = 1; } else if (state.ph === 'cut'){ splitPiles(); setTimeout(function(){ pickPile(1); }, 500); } };
    window.addEventListener('resize', function(){ if (state.ph === 'fan'){ fanGeom(); fanLayout(true); layoutSlots(); } });

    /* 시작 */
    deck(false);
    if (RM){ state.order = perm(CN); state.bottom = state.order[0]; setTimeout(startFan, 50); }
    else { setTimeout(startShuffle, 120); skip.hidden = false; }
    return { stop:function(){ cancelAnimationFrame(raf); state.ph = 'x'; } };
  }

  /* ---------- 카드마다 긴 풀이 (2026-12-14 소율: "타로 해설 너무 짧아, 문장도 길게")
     s 그림 속 이야기 · m 바로 섰을 때 · mr 거꾸로 섰을 때 · c 조심할 점. 전통 타로의 상징을 우리 그림에 맞게 우리 말로 새로 씀 ---------- */
  var LONG = [
    { s:'구름다리 끝에 선 나그네가 짐 보따리 하나만 메고 하늘을 올려다보고 있어요. 발밑이 어디로 이어지는지는 모르지만, 표정에는 두려움보다 설렘이 더 커요. 옆을 따라오는 강아지는 아직 다 알지 못해도 괜찮다고 짖어 주는 작은 직감이에요.',
      m:'이 카드는 모든 이야기의 첫 장이에요. 아직 아무것도 정해지지 않았다는 건 약점이 아니라 어디로든 갈 수 있다는 자유예요. 계산을 다 끝낸 뒤에 움직이려 하면 기회가 먼저 지나가기 쉬우니, 지금은 작게라도 첫발을 떼는 쪽이 운을 부르는 때예요. 처음 해 보는 일, 처음 가는 곳, 처음 말을 거는 사람에게서 뜻밖의 문이 열려요. 서툴러도 괜찮아요. 이 카드는 잘하는 것보다 시작하는 것을 더 크게 칭찬해요.',
      mr:'거꾸로 선 나그네는 발밑을 보지 않고 뛰어내리려는 모습이에요. 설렘이 너무 커서 준비 없이 덤비거나, 반대로 떠나는 게 무서워 제자리만 맴도는 상태일 수 있어요. 지금 떠나고 싶은 마음이 정말 새 길을 향한 건지, 지금 자리가 싫어서 피하고 싶은 건지 먼저 나눠 보세요. 한 박자만 쉬고 가진 것과 필요한 것을 적어 보면, 같은 첫걸음도 훨씬 덜 흔들려요.',
      c:'들뜬 김에 돈을 쓰거나 약속을 덜컥 하지 않기' },
    { s:'도깨비가 방망이를 높이 들고 서 있고, 탁자 위에는 붓·엽전·잔·칼 네 가지 도구가 가지런히 놓여 있어요. 하늘의 기운을 방망이로 받아 땅 위 물건으로 바꾸는 솜씨꾼이에요. 필요한 재료는 이미 다 손닿는 곳에 있다는 그림이에요.',
      m:'지금 나에게 필요한 재주와 도구는 이미 갖춰져 있다는 카드예요. 부족한 걸 더 모으기보다 가진 것을 꺼내 쓰는 순간 일이 움직여요. 말로만 그리던 계획을 손으로 옮기면 생각보다 빨리 모양이 잡혀요. 사람 사이에서도 먼저 표현하고 먼저 제안하는 쪽이 흐름을 쥐게 돼요. 내 말과 행동에 힘이 실리는 때이니, 미뤄 둔 첫 단계를 오늘 해 보세요.',
      mr:'거꾸로 선 도깨비는 재주가 엉뚱한 데로 새는 모습이에요. 말은 그럴듯한데 행동이 따라오지 않거나, 남을 설득하는 데만 힘을 쓰고 정작 내 일은 멈춰 있을 수 있어요. 누군가 지나치게 달콤한 말로 다가온다면 한 번 더 따져 봐도 좋아요. 계획을 줄이고, 오늘 끝낼 수 있는 한 가지만 손에 쥐면 다시 힘이 돌아와요.',
      c:'그럴듯한 말·제안에 바로 넘어가지 않기' },
    { s:'달이 비친 우물가에 무녀가 조용히 앉아 있어요. 무릎 위에는 펼치지 않은 두루마리가 있고, 등 뒤 장막 너머로 물소리만 들려요. 아직 말로 꺼내지 않은 지혜, 겉으로 드러나지 않은 마음을 품은 그림이에요.',
      m:'지금은 서둘러 움직이기보다 조용히 듣고 느낄 때예요. 답은 밖에서 찾기보다 이미 마음속에 있는 경우가 많고, 처음 든 느낌이 생각보다 정확해요. 아직 드러나지 않은 정보나 사람의 속마음이 있으니, 결정은 조금 더 지켜본 뒤에 해도 늦지 않아요. 혼자 있는 시간, 잠들기 전이나 산책할 때 떠오르는 생각을 적어 두면 길잡이가 돼요. 말보다 눈빛으로 통하는 인연에도 좋은 카드예요.',
      mr:'거꾸로 선 무녀는 직감을 무시하거나 마음을 너무 깊이 감춘 모습이에요. 서로 속마음을 말하지 않아 오해가 쌓였을 수 있고, 모르는 사이 돈이나 시간이 새고 있을 수도 있어요. 혼자 끙끙 앓던 걱정이 있다면 믿을 만한 사람에게 한 번 털어놓아 보세요. 숨긴 것을 조금 드러내는 순간 막혀 있던 흐름이 풀려요.',
      c:'확인하지 않은 소문이나 짐작으로 결론 내리지 않기' },
    { s:'삼신할머니가 꽃밭 한가운데 앉아 씨앗을 뿌리고 있어요. 발밑에는 곡식이 익어 가고, 주변 나무마다 열매가 달렸어요. 아끼고 돌본 것이 자라서 넉넉해지는 계절의 그림이에요.',
      m:'정성 들여 가꿔 온 것이 열매를 맺는 카드예요. 관계든 돈이든 일이든, 꾸준히 돌본 만큼 불어나는 흐름에 들어와 있어요. 지금은 무언가를 새로 시작하기보다 이미 가진 것을 잘 먹이고 다듬을 때예요. 사람을 챙기면 그 마음이 다시 나에게 돌아오고, 몸과 마음을 편안하게 할수록 운도 넉넉해져요. 조급해하지 않아도 꽃은 제때 핀다는 걸 믿어도 좋아요.',
      mr:'거꾸로 선 삼신은 주기만 하다 지친 모습이에요. 남을 챙기느라 정작 나를 돌보지 못했거나, 편안함에 기대 씀씀이가 커졌을 수 있어요. 지나친 돌봄은 상대를 약하게 만들기도 해요. 오늘은 받는 연습, 쉬는 연습을 해 보세요. 나부터 채워야 다시 나눌 힘이 생겨요.',
      c:'남의 일까지 떠안아 내 몫을 놓치지 않기' },
    { s:'바위산을 등지고 임금이 돌 옥좌에 앉아 있어요. 한 손에는 홀, 다른 손에는 둥근 구슬을 들었고, 발아래로 마을과 길이 반듯하게 나 있어요. 규칙을 세워 흐트러진 것을 바로잡는 힘의 그림이에요.',
      m:'기준을 세우고 책임을 질 때 일이 풀리는 카드예요. 흔들리던 마음도 "나는 이렇게 하겠다"는 원칙 하나가 생기면 단단해져요. 돈은 예산을 세우면 모이고, 일은 내가 판을 이끌 때 속도가 붙어요. 결정을 미루던 일이 있다면 지금이 정할 때예요. 관계에서는 믿음직하게 기댈 수 있는 사람, 혹은 내가 그런 사람이 되어 줄 때를 뜻해요.',
      mr:'거꾸로 선 임금은 질서가 고집으로 바뀐 모습이에요. 내 방식만 옳다고 밀어붙이거나, 반대로 남의 통제 아래 숨이 막혀 있을 수 있어요. 윗사람이나 가족과 부딪히기 쉬운 때이니 말투를 한 번 고르세요. 모든 걸 쥐려 할수록 더 꼬이니, 하나쯤은 내려놓아도 괜찮아요.',
      c:'내 말이 맞다는 이유로 상대 말을 끊지 않기' },
    { s:'서당 마루에 훈장님이 앉아 두 제자에게 글을 가르치고 있어요. 벽에는 오래된 책이 쌓여 있고, 마당에는 은행나무가 서 있어요. 먼저 길을 걸은 사람의 지혜가 다음 사람에게 건너가는 그림이에요.',
      m:'배움과 믿음, 검증된 길에 운이 붙는 카드예요. 혼자 길을 만들기보다 먼저 겪은 사람의 말을 듣는 쪽이 지금은 빨라요. 자격증, 공부, 교육, 상담처럼 배우는 일에서 문이 열리고, 어른의 소개나 축복을 받는 인연도 좋아요. 돈은 유행보다 오래 검증된 방법이 지켜 줘요. 궁금한 걸 묻는 걸 부끄러워하지 마세요.',
      mr:'거꾸로 선 훈장은 낡은 틀에 갇힌 모습이에요. 남들이 다 하니까, 원래 그렇게 하니까 따르고 있지만 마음은 맞지 않을 수 있어요. 남의 기준에 맞춘 선택에 지쳐 있다면 내 경험도 답이라는 걸 기억하세요. 새 방법 하나를 들여 보면 막힌 곳이 뚫려요.',
      c:'남들 다 한다는 이유만으로 따라 하지 않기' },
    { s:'은하수 위에 까치와 까마귀가 다리를 놓고, 양쪽 끝에서 두 사람이 서로를 향해 걸어오고 있어요. 하늘에는 둘을 지켜보는 달이 떠 있어요. 마음이 닿는 순간과, 그 다리를 건널지 고르는 선택의 그림이에요.',
      m:'서로를 향한 끌림과 마음을 고르는 때를 말하는 카드예요. 사랑에서는 마음을 확인하기 좋은 흐름이고, 일과 돈에서는 함께하는 사람과 손발이 맞는 때예요. 무엇보다 이 카드는 "마음이 가는 쪽"을 고르라고 해요. 조건만 맞춘 선택보다 내가 진심으로 좋아하는 쪽이 오래가요. 두 갈래 중 하나를 골라야 한다면, 고른 뒤 뒤돌아보지 않는 게 중요해요.',
      mr:'거꾸로 선 오작교는 마음이 둘로 갈라진 모습이에요. 조건과 마음 사이에서 갈팡질팡하거나, 가까운 사람과 돈·약속 문제로 엇갈리기 쉬워요. 확실하지 않을 때는 서두르지 말되, 선택을 너무 오래 미루면 다리가 멀어진다는 것도 기억하세요. 스스로 기한을 정해 두면 마음이 정리돼요.',
      c:'두 사람 사이에서 말을 바꾸지 않기' },
    { s:'흰 말 두 마리가 끄는 수레 위에 장수가 서서 앞을 보고 있어요. 고삐를 세게 당기지 않아도 말들이 한 방향으로 달려요. 뜻을 하나로 모았을 때 생기는 앞으로 나아가는 힘의 그림이에요.',
      m:'목표를 정하고 밀어붙이면 이기는 카드예요. 지금은 망설이기보다 속도를 낼 때이고, 이것저것 벌이기보다 하나를 정해 끝까지 가는 쪽이 성과로 이어져요. 서로 다른 생각이나 사람을 한 방향으로 묶는 힘도 생겨요. 이동, 출장, 이사처럼 몸이 움직이는 일에도 좋은 기운이에요. 오늘 끝낼 일 하나를 정하고 끝까지 달려 보세요.',
      mr:'거꾸로 선 수레는 말들이 서로 다른 쪽으로 끄는 모습이에요. 하고 싶은 게 너무 많아 방향을 잃었거나, 욕심에 속도만 내다 지쳐 있을 수 있어요. 잠시 멈춰 지도부터 다시 보세요. 목표를 하나로 줄이면 다시 바퀴가 굴러가요.',
      c:'급하게 밀어붙이다 사람을 놓치지 않기' },
    { s:'어린아이가 맨손으로 큰 호랑이의 턱을 쓰다듬고 있어요. 호랑이는 이빨을 드러내지 않고 눈을 감았어요. 힘으로 누르지 않고 부드러움으로 다스리는 용기의 그림이에요.',
      m:'진짜 힘은 소리 지르는 데서가 아니라 참고 다독이는 데서 나온다는 카드예요. 화나는 일, 버거운 사람, 내 안의 두려움도 부드럽게 마주하면 길들여져요. 지금 버티고 있는 일이 있다면 이미 생각보다 잘 견디고 있어요. 자신을 믿어도 좋아요. 관계에서는 다정함이 고집을 이기는 때예요.',
      mr:'거꾸로 선 아이는 호랑이 앞에서 움츠러든 모습이에요. 자신감이 떨어져 할 말을 못 하거나, 반대로 참던 화가 한꺼번에 터질 수 있어요. 오늘은 큰 싸움을 피하고, 나를 지치게 하는 것 하나를 줄이세요. 작은 성공을 하나 쌓으면 다시 힘이 차요.',
      c:'참았던 감정을 한꺼번에 쏟아내지 않기' },
    { s:'눈 덮인 산길에 산신이 등불 하나를 들고 홀로 서 있어요. 등불은 멀리까지 비추지 않지만 바로 앞 한 걸음은 환히 밝혀 줘요. 세상의 소음에서 물러나 나를 돌아보는 시간의 그림이에요.',
      m:'혼자 생각하는 시간이 답을 주는 카드예요. 바깥 소리를 줄이고 나에게 집중하면 흐릿하던 것이 또렷해져요. 지금 당장 멀리까지 보이지 않아도 괜찮아요. 등불처럼 바로 앞 한 걸음만 밝히면 돼요. 공부, 연구, 혼자 하는 일에 운이 붙고, 경험 많은 사람의 조언도 길잡이가 돼요.',
      mr:'거꾸로 선 산신은 홀로서기가 고립으로 바뀐 모습이에요. 너무 오래 혼자 있어 마음이 닫혔거나, 도움을 청하지 못해 혼자 짐을 지고 있을 수 있어요. 오늘은 한 사람에게라도 먼저 안부를 건네 보세요. 등불은 나눌수록 밝아져요.',
      c:'혼자 결론 내리고 연락을 끊지 않기' },
    { s:'개울가 물레방아가 별빛을 받아 돌아가고 있어요. 물레가 한 바퀴 돌 때마다 아래 있던 칸이 위로 올라오고, 위에 있던 칸은 아래로 내려가요. 운은 늘 돈다는 걸 보여 주는 그림이에요.',
      m:'흐름이 바뀌는 때를 알리는 카드예요. 막혀 있던 일이 뜻밖의 계기로 풀리거나, 생각지 못한 기회와 사람이 들어와요. 이 카드는 "지금 들어온 바람을 타라"고 해요. 제안이 오면 너무 재지 말고 응답해 보세요. 좋은 때가 오면 미리 준비해 둔 사람이 그 덕을 가장 크게 봐요.',
      mr:'거꾸로 선 물레방아는 박자가 어긋난 모습이에요. 애써도 일이 자꾸 엇나가거나, 같은 문제가 되풀이될 수 있어요. 이건 내 잘못이라기보다 때가 아직 맞지 않는 거예요. 무리하게 바퀴를 돌리지 말고, 다음 바람이 올 때까지 기본을 다져 두세요.',
      c:'운이 안 풀린다고 큰 승부를 걸지 않기' },
    { s:'판관이 한 손에 금저울, 다른 손에 곧은 칼을 들고 앉아 있어요. 저울의 두 접시가 반듯하게 수평을 이루고 있어요. 주고받은 것이 제자리를 찾는 공정함의 그림이에요.',
      m:'뿌린 대로 거두고, 따질 건 따지는 때라는 카드예요. 계약, 정산, 서류, 약속처럼 분명히 해야 할 일을 정리하기 좋아요. 정직하게 해 온 일은 제대로 인정받고, 미뤄 둔 문제는 원칙대로 풀면 깔끔하게 끝나요. 관계에서도 서로 주고받는 것이 균형을 이룰 때 오래가요.',
      mr:'거꾸로 선 판관은 저울이 한쪽으로 기운 모습이에요. 나만 손해 보는 느낌이 들거나, 반대로 내가 기울어진 판단을 하고 있을 수 있어요. 감정이 앞서면 판단이 흐려지니, 사실과 숫자를 적어 놓고 다시 보세요. 서류와 계약은 한 번 더 확인하세요.',
      c:'계약서·약속 내용을 꼼꼼히 확인하기' },
    { s:'버드나무 가지에 한 사람이 한쪽 발을 걸고 거꾸로 매달려 있어요. 그런데 표정은 괴롭지 않고 오히려 편안하게 웃고 있어요. 멈춘 자리에서 세상을 반대로 보며 새로운 답을 얻는 그림이에요.',
      m:'잠시 멈추는 것이 손해가 아니라는 카드예요. 일이 막혀 있다면 억지로 밀기보다 한 걸음 물러나 반대 쪽에서 보세요. 지금까지 당연했던 것을 뒤집어 보면 답이 보여요. 기다림이 필요한 일에서는 조급해하지 않을수록 결과가 좋아요. 내가 먼저 양보한 것이 나중에 더 큰 것으로 돌아올 수 있어요.',
      mr:'거꾸로 선 이 카드는 의미 없는 희생을 계속하는 모습이에요. 다른 사람을 위해 참고 있지만 아무것도 달라지지 않는다면, 그건 멈춤이 아니라 제자리걸음이에요. 언제까지 기다릴지 스스로 선을 정하세요. 내려와야 할 때 내려오는 것도 용기예요.',
      c:'참기만 하면서 상대가 알아주길 기다리지 않기' },
    { s:'새벽 강가에 나룻배 한 척이 이쪽 기슭을 떠나 건너편으로 가고 있어요. 뒤쪽 하늘은 아직 어둡지만, 건너편에서는 해가 떠오르고 있어요. 하나가 끝나야 새로운 것이 들어온다는 그림이에요.',
      m:'겉모습은 무서워 보여도 사실은 "끝과 새 시작"을 말하는 카드예요. 오래 붙들고 있던 관계, 습관, 일, 물건을 정리할 때가 왔다는 뜻이에요. 무언가를 떠나보내면 그 자리로 새 기회가 들어와요. 아쉬움은 자연스러운 거예요. 강을 건너면 다른 풍경이 기다리고 있어요.',
      mr:'거꾸로 선 나룻배는 떠나야 할 기슭에 묶여 있는 모습이에요. 이미 끝난 것을 놓지 못해 새것이 들어올 자리가 없을 수 있어요. 한꺼번에 다 정리하지 않아도 괜찮아요. 오늘은 작은 것 하나만 떠나보내 보세요. 마음이 조금씩 가벼워져요.',
      c:'끝난 일을 붙잡고 같은 말을 되풀이하지 않기' },
    { s:'선녀가 두 그릇을 들고 은하수 물을 한쪽에서 다른 쪽으로 천천히 옮겨 담고 있어요. 한 방울도 넘치지 않게 손을 맞추고, 한 발은 물에, 한 발은 땅에 두었어요. 서로 다른 것을 알맞게 섞는 조화의 그림이에요.',
      m:'지나치지도 모자라지도 않게 맞추는 때라는 카드예요. 일과 쉼, 나와 남, 쓰는 돈과 모으는 돈 사이에서 알맞은 비율을 찾으면 흐름이 부드러워져요. 서두르지 않고 천천히 섞을수록 좋은 결과가 나와요. 몸과 마음의 회복에도 좋은 카드예요. 무리하지 말고 쉬어 가는 것도 일의 일부예요.',
      mr:'거꾸로 선 선녀는 그릇의 물이 넘치는 모습이에요. 일이든 음식이든 돈이든 한쪽으로 지나치게 쏠려 균형이 깨졌을 수 있어요. 오늘은 무언가 하나를 줄이는 날로 정해 보세요. 덜어 낼수록 다시 맞춰져요.',
      c:'과식·과로·과소비 중 하나라도 줄이기' },
    { s:'금사슬을 든 도깨비가 웃으며 앉아 있고, 사슬 끝에는 두 사람이 묶여 있어요. 그런데 자세히 보면 사슬은 느슨해서 마음만 먹으면 벗어날 수 있어요. 나를 묶는 유혹과 집착의 그림이에요.',
      m:'나를 붙잡는 것이 무엇인지 들여다보라는 카드예요. 끊고 싶은데 끊지 못하는 습관, 좋지 않다는 걸 알면서도 끌리는 관계나 돈 이야기가 있다면 지금 드러나요. 이 카드가 나왔다는 건 사슬이 생각보다 느슨하다는 뜻이기도 해요. 욕심과 즐거움 자체가 나쁜 건 아니에요. 다만 그것이 나를 끌고 다니지 않게 고삐를 내가 쥐세요.',
      mr:'거꾸로 선 도깨비는 사슬이 풀리는 모습이에요. 오래 매여 있던 것에서 벗어날 힘이 생기는 때예요. 끊고 싶던 습관을 줄이거나, 나를 힘들게 하던 관계에 선을 긋기 좋아요. 벗어난 뒤 허전함이 와도 다시 돌아가지 않도록 그 자리를 좋은 것으로 채우세요.',
      c:'쉽게 큰돈을 번다는 이야기 멀리하기' },
    { s:'산 위 누각에 갑자기 벼락이 내리치고, 지붕의 기와가 흩어지고 있어요. 하지만 번쩍이는 빛 덕분에 어둠 속에 숨어 있던 길도 함께 보여요. 무너지면서 진실이 드러나는 그림이에요.',
      m:'예상하지 못한 변화가 찾아오는 카드예요. 놀라는 일이 있을 수 있지만, 그건 이미 금이 가 있던 것이 드러나는 과정이에요. 흔들리는 것을 억지로 붙들기보다 무너질 것은 무너지게 두고 기초부터 다시 쌓는 게 나아요. 소란이 지나고 나면 더 튼튼한 걸 세울 수 있어요. 중요한 자료와 약속은 미리 챙겨 두세요.',
      mr:'거꾸로 선 누각은 무너짐을 미루고 있는 모습이에요. 문제가 있다는 걸 알면서도 모른 척하고 있거나, 작은 금을 그냥 두고 있을 수 있어요. 지금 손보면 작게 끝날 일이니, 피하던 이야기나 점검을 오늘 해 보세요.',
      c:'중요한 파일·사진·서류는 미리 백업하기' },
    { s:'별이 가득한 밤, 선녀가 무릎을 꿇고 은하수 물을 두 항아리에 길어 땅과 냇물에 나눠 붓고 있어요. 물이 닿은 자리마다 새싹이 돋아요. 큰 일을 겪은 뒤 다시 찾아오는 희망의 그림이에요.',
      m:'회복과 희망을 말하는 카드예요. 지쳐 있었다면 이제 숨이 트이고, 바라던 일이 천천히 이루어지는 쪽으로 흘러가요. 이 카드는 크게 무언가를 하라기보다 마음을 맑게 하고 바라는 걸 분명히 하라고 해요. 소원을 말로 하거나 적어 두면 길이 보여요. 나를 있는 그대로 보여 줄 때 좋은 인연도 다가와요.',
      mr:'거꾸로 선 선녀는 희망을 잠시 잃은 모습이에요. 애써도 달라지는 게 없다고 느끼거나, 스스로를 너무 낮게 보고 있을 수 있어요. 큰 꿈 대신 오늘 할 수 있는 작은 일 하나를 정해 보세요. 별은 구름 뒤에서도 그대로 떠 있어요.',
      c:'지쳤을 때 큰 결정을 내리지 않기' },
    { s:'달빛 아래 두 갈래 길이 나 있고, 길가에는 여우가 지나가며 뒤를 돌아봐요. 연못 위로 안개가 피어올라 무엇이 진짜인지 헷갈려요. 보이지 않는 것에 대한 불안과 상상의 그림이에요.',
      m:'지금은 모든 게 또렷하지 않은 때라는 카드예요. 불안이 실제보다 크게 느껴지고, 남의 말이나 내 상상이 사실처럼 보일 수 있어요. 이럴 땐 큰 결정을 서두르지 마세요. 확인할 수 있는 것부터 하나씩 확인하면 안개가 걷혀요. 꿈이나 직감이 힌트를 주기도 하니 적어 두면 좋아요.',
      mr:'거꾸로 선 여우는 안개가 걷히는 모습이에요. 헷갈리던 일의 진짜 모습이 드러나고, 숨겨졌던 사실이 밝혀질 수 있어요. 불안했던 마음도 차츰 가라앉아요. 이제 확인된 것만 가지고 다음 걸음을 정하세요.',
      c:'확인하지 않은 말로 사람을 판단하지 않기' },
    { s:'해바라기 밭 한가운데 아이가 해를 품에 안고 활짝 웃고 있어요. 하늘엔 구름 한 점 없고, 아이를 태운 조랑말도 신나게 뛰어요. 꾸밈없는 기쁨과 성공의 그림이에요.',
      m:'타로에서 가장 밝은 카드 중 하나예요. 하는 일이 잘 풀리고, 사람들 사이에서 내 모습이 환하게 드러나는 때예요. 숨기지 말고 솔직하게 표현할수록 운이 커져요. 사랑, 일, 건강 모두 기운이 좋은 편이고, 노력한 것이 눈에 보이는 결과로 돌아와요. 좋은 일을 주변과 나누면 기쁨이 더 오래가요.',
      mr:'거꾸로 선 아이는 해가 잠시 구름에 가린 모습이에요. 좋은 흐름은 그대로인데 기대만큼 빨리 보이지 않아 서운할 수 있어요. 지나친 자신감으로 작은 실수를 놓치지 않도록 한 번만 더 확인하세요. 구름은 곧 지나가요.',
      c:'잘 풀릴 때 자랑보다 감사를 먼저 하기' },
    { s:'보름달 아래 봉황이 날개를 펴고 울자, 잠들어 있던 사람들이 하나둘 일어나 하늘을 올려다봐요. 오래 묻어 둔 것을 다시 꺼내 새로 시작하라는 부름의 그림이에요.',
      m:'잠들어 있던 무언가가 다시 깨어나는 카드예요. 미뤄 둔 연락, 접어 둔 꿈, 끝내지 못한 일이 다시 나를 부르고 있어요. 지난 일을 돌아보고 정리한 뒤 새 출발을 하기 좋은 때예요. 결과 발표, 평가, 답을 기다리던 일에도 소식이 와요. 부름에 응답하면 다음 장이 열려요.',
      mr:'거꾸로 선 봉황은 부름을 듣고도 망설이는 모습이에요. 다시 시작하고 싶지만 예전 실패가 떠올라 발이 떨어지지 않을 수 있어요. 지나간 일로 나를 너무 심하게 탓하지 마세요. 작은 답장 하나, 작은 시도 하나면 충분해요.',
      c:'지난 실수로 나를 계속 탓하지 않기' },
    { s:'청룡·백호·주작·현무가 네 방향에서 둥근 원을 지키고, 그 가운데서 한 사람이 춤을 추고 있어요. 긴 여정이 한 바퀴 돌아 완성된 그림이에요.',
      m:'하나의 이야기가 아름답게 마무리되는 카드예요. 해 온 일이 결실을 맺고, 노력한 만큼 인정받는 때예요. 끝까지 해낸 나를 칭찬해 주세요. 완성은 끝이 아니라 다음 여정의 시작이기도 해요. 여행, 졸업, 마무리, 큰 목표의 달성처럼 한 단계를 넘는 일에 좋은 기운이에요.',
      mr:'거꾸로 선 이 카드는 마지막 한 걸음을 남겨 둔 모습이에요. 거의 다 왔는데 마무리가 늦어지거나, 끝맺지 못한 일이 마음에 걸려 있을 수 있어요. 새로 벌이기보다 남은 하나를 끝내는 데 힘을 모으세요. 끝낸 순간 생각보다 큰 홀가분함이 와요.',
      c:'마무리 전에 새 일을 벌이지 않기' }
  ];
  for (var li = 0; li < DECK.length; li++) DECK[li].L = LONG[li];
  window.WJT = { jo:jo, DECK:DECK, TOPIC:TOPIC, ROMAN:ROMAN, EL_N:EL_N, SPECIAL:SPECIAL, flow:flow, line:line, face:face, table:table, hap:hap, snd:snd, setSound:setSound, sound:function(){ return SND.on; }, IMG:function(){ return TAROT_IMG; } };
})();
