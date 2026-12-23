/* 우니조아 살아 있는 그림 (2026-12-23 소율: 캐릭터 요소요소가 움직이게)
   한 장짜리 그림을 부위별로 움직인다: 머리카락·옷자락·꼬리·연기는 물결, 노리개·등불·방울은 흔들, 토끼 귀는 쫑긋, 눈은 깜빡, 촛불·달·그릇은 은은하게.
   사람 얼굴과 손거울은 K 로 지정해 절대 일그러지지 않게 한다.
   방식: 화면 밖 WebGL 캔버스 하나로 그려서 그림 위 2D 캔버스에 옮긴다(그림마다 WebGL 을 켜지 않는다). 초당 30장, 화면에 보일 때만.
   꺼지는 때: 동작 줄이기 · data-perf=lite · WebGL 없음 · 실제로 느릴 때(그림은 그대로 남는다).
   좌표는 그림 가로·세로의 %. 새 그림을 넣거나 바꾸면 여기 줄을 추가·수정한다. 줄이 없는 그림은 움직이지 않는다.
     K 고정(얼굴)  x y rx ry            W 물결 x y rx ry 세기 방향(도, 0=오른쪽 90=아래)
     S 매달린 것   x 윗점y 반폭 길이 세기   E 토끼 귀 x 뿌리y 반폭 길이(위로) 세기
     L 빛          x y rx ry 세기         P 눈 깜빡 x y rx ry 짝번호(같으면 같이 깜빡) */
var ALIVE = (function(){
  var MAP = {
    'v2-reader-home':'K 43 27 13 13;W 22 36 13 20 11 100;W 24 74 28 26 13 110;W 82 34 14 24 10 270;S 12 16 5 16 7;L 64 60 18 20 40;L 63 18 16 17 14',
    'v2-dory':'K 52 22 13 13;W 25 38 16 17 14 110;W 46 88 50 14 12 20;W 82 72 14 18 9 100;W 42 9 9 7 7 0;S 55 62 6 18 8;L 56 9 12 9 14;L 55 57 9 7 40',
    'v2-neuru':'K 49 17 13 14;W 66 72 34 18 13 0;W 80 28 20 14 14 180;W 12 14 12 12 12 0;W 20 84 20 12 8 90;L 66 74 32 18 40;L 81 6 8 6 18',
    'v2-yahwa':'K 60 31 11 13;K 73 49 10 9;W 48 26 58 32 15 250;W 28 80 38 22 13 110;W 18 54 10 16 10 100;S 69 62 5 15 8;S 38 34 5 16 7;L 73 49 11 11 34;L 86 9 8 9 32',
    'v2-uni':'E 42 30 8 17 9;E 56 28 7 16 9;W 20 56 20 16 14 160;W 80 62 9 14 11 20;W 50 82 48 9 9 0;W 18 24 17 12 7 90;S 42 58 5 8 9;L 68 49 14 9 34;L 82 22 8 7 22;P 53.6 38.9 3 2.4 1',
    'v2-joa':'E 37 29 8 16 10;W 62 28 9 8 9 60;W 15 58 16 14 14 160;W 85 57 9 12 12 20;W 48 78 46 11 9 0;W 18 12 18 10 7 90;L 71 33 11 9 45;L 64 48 9 9 32;P 45.2 36.6 3 2.4 1;P 56.7 34.1 2.6 2.2 1',
    'v2-reader-tarot':'K 49 30 5 6;W 38 39 9 15 12 100;W 32 74 34 22 14 130;W 63 57 7 14 9 100;W 14 94 16 7 8 90;W 85 14 15 9 10 0;L 63 23 16 11 22;L 63 35 6 6 45',
    'v2-mago':'K 53 19 11 11;W 16 10 22 10 12 30;W 91 17 12 12 11 150;W 50 82 46 8 10 0;W 22 62 18 10 7 60;W 80 62 18 10 7 120;S 20 26 5 8 8;L 8 41 8 8 60;L 93 41 8 8 60;W 8 40 3 4 5 270;W 93 40 3 4 5 270;L 50 40 18 14 10',
    'scene-unijoa-pouch':'E 22 32 6 14 9;E 35 31 6 14 9;E 71 34 5 11 10;W 79 32 7 7 8 60;W 11 45 13 12 13 160;W 93 48 10 13 12 20;W 50 62 50 8 9 0;W 12 9 14 8 7 90;L 56 52 13 12 34;L 54 36 8 9 50;L 50 8 11 9 16;L 80 13 20 12 30;P 33.8 34.6 2.4 2.2 1;P 41 33.1 1.8 1.8 1;P 63.4 38.8 2.4 2.2 4;P 71 40 2.2 2.1 4',
    'v2-2027':'K 51 43 8 7;L 49 37 24 22 24;W 65 80 42 16 12 0;W 22 60 22 13 6 90;W 18 9 18 8 10 0;L 50 28 34 26 10',
    'v2-money':'K 42 33 20 14;W 50 46 50 10 11 0;W 28 13 28 11 13 0;W 78 60 20 10 11 180;W 86 24 13 13 9 90;S 71 31 9 15 3;L 55 47 48 14 40;L 71 40 9 9 22',
    'v2-love':'S 50 62 12 30 6;S 86 2 13 40 5;W 14 21 16 14 8 90;W 80 66 24 14 12 0;W 82 42 9 14 6 100;L 86 17 14 16 45;L 28 9 14 11 14;L 50 42 24 14 14',
    'v2-duo':'S 23 53 8 20 7;S 77 53 8 20 7;S 89 0 10 34 5;W 14 14 15 12 8 90;W 84 78 16 14 7 90;W 78 92 26 9 11 0;W 10 60 13 8 10 0;L 89 11 12 13 45;L 50 45 10 9 34;L 55 14 14 12 14',
    'v2-life':'L 50 28 30 24 26;L 50 56 30 12 45;W 38 19 18 8 12 0;W 60 32 12 6 10 0;W 84 48 16 7 8 0;L 8 38 13 20 34;L 84 8 10 8 18;W 8 6 12 7 7 90;W 84 20 16 8 6 90',
    'v2-one':'L 90 68 16 15 50;W 90 67 3 5 6 270;S 48 53 5 13 6;W 26 7 24 8 7 90;W 13 88 14 14 7 90;L 45 15 40 9 30;L 72 16 16 16 16;L 51 48 9 7 14',
    'v2-reader':'K 53 28 12 13;W 24 38 10 22 11 100;W 22 80 26 20 13 110;W 82 76 20 22 13 70;S 22 15 5 14 7;L 54 55 18 10 42;L 50 18 26 18 12',
    'scene-reader-pillars':'K 45 26 11 12;W 27 46 8 18 11 100;W 26 62 22 13 12 110;W 72 60 16 10 11 70;S 11 8 7 26 5;S 27 16 4 12 7;L 11 16 10 12 45;L 64 41 14 11 50;L 76 28 20 11 32;L 48 12 16 12 12',
    'v2-reader-spread':'K 50 30 7 7;W 26 15 28 15 15 20;W 76 24 26 14 14 160;W 50 92 52 9 13 0;W 30 46 14 6 7 120;W 70 46 14 6 7 60;L 50 60 16 11 45;L 22 31 6 7 60;L 80 32 6 7 60;L 15 41 6 6 50;L 92 48 7 7 50;L 67 7 8 6 18',
    'scene-yahwa-mirror':'K 54 29 12 12;K 76 35 13 12;W 48 26 58 32 15 250;W 32 58 9 22 11 100;W 44 79 46 12 13 20;S 76 1 6 15 5;S 34 32 5 16 7;S 72 62 5 13 8;L 76 35 12 11 30;L 76 8 8 9 45;L 22 5 8 6 18',
    'v2-past-bg':'W 50 30 42 14 10 0;W 50 70 38 5 9 0;W 88 16 14 14 7 90;L 50 45 30 22 12;L 50 11 18 9 16',
    'load-reader':'K 53 26 12 13;W 27 40 9 19 11 100;W 20 66 22 15 13 110;W 84 66 20 14 13 70;W 78 28 17 16 9 270;S 22 16 5 13 7;L 58 50 17 10 50;L 78 26 18 18 30;L 50 18 26 17 12',
    'load-dory':'K 50 23 13 14;W 24 42 14 16 15 110;W 42 82 42 8 11 0;W 84 70 14 14 9 100;W 41 8 8 6 7 0;S 55 67 6 17 9;S 86 2 10 34 5;L 87 14 13 13 48;L 55 61 11 9 40;W 12 10 13 9 7 90',
    'load-neuru':'K 47 19 14 14;W 22 12 22 10 13 0;W 86 32 14 9 12 180;W 14 52 13 9 8 100;W 50 82 50 6 9 0;S 61 42 5 20 6;L 89 53 14 13 50;W 89 53 3 5 6 270;L 58 41 10 7 38;L 72 14 14 12 14',
    'load-yahwa':'K 59 32 11 12;W 45 18 58 24 15 250;W 82 26 11 13 13 280;W 38 73 42 12 13 20;W 18 52 9 14 10 100;S 75 67 5 16 8;S 33 30 6 17 7;L 79 41 12 13 28;L 81 10 9 9 45;L 21 8 8 6 18',
    'scene-mago-event':'K 55 18 11 11;W 28 62 32 20 14 160;W 82 70 24 18 14 20;W 91 20 12 20 13 250;W 50 80 40 7 11 0;S 11 27 5 9 9;L 17 15 18 15 50;L 6 42 7 8 60;L 94 42 7 8 60;L 70 38 9 7 26',
    'scene-dory-thread':'K 44 22 9 10;W 29 36 12 15 13 110;S 12 5 7 26 5;S 52 45 4 13 8;W 68 86 34 9 9 0;W 22 8 18 9 7 90;L 12 16 11 12 48;L 70 82 22 10 32;L 61 9 12 9 14;L 80 25 14 10 34',
    'scene-neuru-coins':'K 41 19 12 13;S 66 22 7 12 7;W 82 30 16 24 11 270;W 30 12 28 9 13 0;W 92 58 10 12 8 90;L 65 52 20 11 50;L 82 32 16 24 34;L 66 29 8 8 26',
    'v2-dream':'K 66 46 20 14;W 18 45 26 44 15 260;W 66 14 34 20 14 200;W 58 90 48 13 14 340;W 64 76 20 9 8 0;W 80 82 14 9 7 90;L 50 26 13 13 26;L 82 49 16 9 45;S 56 44 4 11 7',
    'scene-unijoa-letter':'E 26 33 6 15 9;E 36 32 6 16 9;E 62 38 5 15 10;W 71 38 6 7 8 60;W 12 49 13 11 13 160;W 86 53 13 10 12 20;S 81 9 7 22 5;S 66 48 4 9 9;L 81 16 11 11 48;L 47 46 9 7 26;L 94 40 8 26 28;L 35 9 12 9 16;P 35 36.1 2.4 2.2 1;P 63.6 41.6 2.3 2.2 4;P 55.4 38.9 2 2 4',
    'st-reader-1':'K 54 27 12 13;W 30 41 8 18 11 100;W 12 66 16 14 13 110;W 86 67 18 13 13 70;S 24 14 5 13 7;L 72 46 16 10 50;L 52 16 26 17 12;L 5 35 9 20 32',
    'st-reader-2':'K 48 28 12 12;W 24 42 9 16 11 100;W 87 58 18 13 14 20;W 26 70 26 8 12 110;W 78 22 16 21 10 280;S 20 20 5 13 7;L 63 37 18 10 52;L 78 22 17 21 32',
    'st-reader-3':'K 34 21 11 12;W 15 40 8 17 11 100;W 80 57 14 15 13 70;W 22 70 24 9 12 110;S 5 19 5 13 7;L 73 18 26 12 34;L 43 48 14 7 50',
    'st-reader-4':'K 32 22 6 8;W 19 40 12 20 13 110;W 46 60 26 13 13 80;W 72 25 24 9 10 0;W 86 46 14 7 7 90;W 80 62 22 9 9 0;L 52 31 12 8 50;L 72 25 24 9 34;L 89 12 11 9 45;S 9 18 4 9 7',
    'st-reader-5':'K 60 24 10 11;W 24 33 24 15 15 170;W 14 58 18 11 14 160;W 52 72 46 9 13 0;L 78 37 20 14 50;S 28 12 5 10 7;W 84 18 14 9 11 0',
    'st-reader-6':'K 50 21 11 11;W 34 32 8 12 9 100;W 14 45 16 15 12 110;W 82 42 14 10 11 40;L 50 57 36 14 55;L 14 59 13 8 40;S 24 9 5 12 7;L 90 24 13 10 32;W 80 10 20 8 10 0',
    'st-reader-7':'K 55 22 13 13;K 58 34 7 10;W 32 32 9 15 10 100;W 20 66 21 12 13 110;W 83 63 17 12 13 70;S 24 12 5 13 7;L 76 34 13 10 38;S 68 45 5 9 7;L 55 14 22 14 12;L 6 32 9 9 34',
    'scene-reader-twist':'K 45 27 9 10;W 27 38 16 13 13 150;W 80 14 20 15 10 200;W 76 62 20 17 13 60;W 24 64 22 14 13 120;W 46 84 46 9 13 0;W 92 32 9 10 7 90;S 13 5 6 14 5;L 73 11 18 13 52;L 13 11 9 9 45;L 60 32 9 14 14',
    'st-dory-1':'K 48 14 17 15;W 24 26 14 15 15 110;W 62 82 42 9 12 0;W 90 68 13 12 10 100;S 55 60 6 20 9;L 55 56 10 8 40;L 80 40 20 12 18',
    'st-dory-2':'K 44 18 9 10;W 19 28 18 10 15 170;W 60 70 42 9 12 0;W 86 48 14 13 10 100;S 74 2 7 24 5;S 50 50 5 13 9;S 8 8 6 10 6;L 74 10 11 11 48;L 56 34 38 15 42',
    'st-dory-3':'K 41 18 10 10;W 18 25 17 10 15 170;W 50 76 50 8 11 0;W 90 52 10 14 10 100;S 80 0 7 24 5;S 11 8 6 10 6;L 80 10 11 11 48;L 54 55 26 15 50',
    'st-dory-4':'K 24 21 7 8;W 9 29 10 10 13 170;W 30 64 28 7 11 0;W 84 48 12 13 8 90;S 27 2 6 19 5;S 34 45 4 10 9;L 27 10 9 10 48;L 84 44 14 14 38;L 70 24 18 7 45;L 78 7 8 6 18;W 60 34 26 7 6 0',
    'st-dory-5':'K 49 18 11 11;W 18 32 20 15 17 170;W 50 76 50 8 12 0;S 60 60 9 12 9;S 84 0 9 27 6;L 84 11 13 12 48;L 57 48 32 17 60;W 88 30 13 12 10 150',
    'st-dory-6':'K 46 18 10 11;W 18 36 18 12 16 170;W 85 66 15 15 14 60;W 20 74 22 9 12 0;S 55 54 6 16 9;S 82 3 8 28 5;S 10 8 6 9 6;L 54 46 28 20 60;L 82 10 12 12 48',
    'st-dory-7':'K 53 20 12 12;K 57 44 13 4;W 30 38 9 17 13 110;W 50 80 50 8 11 0;W 76 30 16 7 11 0;S 82 3 9 33 5;S 11 8 7 10 6;L 82 13 13 13 48;L 59 54 17 14 50',
    'scene-dory-twist':'K 47 18 11 11;W 17 28 18 11 16 170;W 80 32 21 17 15 220;W 46 72 46 9 12 0;S 53 56 9 20 9;S 83 3 9 31 5;S 11 8 7 10 6;L 83 12 13 13 48;L 53 47 17 13 48',
    'st-neuru-1':'K 47 16 14 13;S 69 22 8 13 8;S 11 14 5 12 5;W 12 48 12 12 8 100;W 50 80 50 8 9 0;W 92 40 8 9 7 90;L 69 30 16 12 34;L 11 20 9 10 48;L 81 7 9 7 18',
    'st-neuru-2':'K 48 14 12 12;W 48 42 24 13 12 100;W 86 24 15 12 13 0;W 14 10 16 9 13 0;W 17 42 14 13 12 110;S 74 27 6 9 7;L 56 57 24 11 52;L 46 40 24 14 38',
    'st-neuru-3':'K 49 18 13 14;W 24 12 26 9 13 0;W 50 74 50 7 10 0;S 80 23 7 9 7;L 58 56 40 14 46;L 78 6 9 7 18;L 90 24 10 6 30;W 12 6 14 7 7 90',
    'st-neuru-4':'W 74 46 28 15 11 0;W 26 17 15 11 7 90;W 13 56 8 14 9 100;W 88 58 13 9 6 90;L 54 24 15 11 55;L 36 34 14 9 42;L 84 26 16 11 42;L 74 7 9 7 18;W 60 84 50 8 9 0',
    'st-neuru-5':'K 50 16 12 13;W 14 32 14 13 11 170;W 86 60 16 11 13 180;W 50 76 50 7 11 0;S 71 26 7 9 9;S 87 2 8 21 7;S 16 18 5 11 6;L 40 57 24 14 60;L 16 23 9 8 40',
    'st-neuru-6':'K 50 15 12 13;W 11 46 14 17 13 90;W 89 48 13 17 13 270;W 84 16 16 11 12 0;W 50 70 44 6 5 0;S 72 16 6 10 8;L 50 60 46 13 60;L 12 50 14 16 30;L 88 48 14 16 30',
    'st-neuru-7':'K 50 17 13 13;W 18 11 20 11 13 0;W 82 28 18 10 13 180;W 12 48 13 12 9 100;W 50 82 50 8 10 0;L 53 53 22 9 42;L 82 65 7 8 28;W 86 54 14 9 8 80',
    'scene-neuru-twist':'K 47 22 12 14;S 57 37 9 14 8;W 84 44 18 18 12 290;W 82 12 18 11 13 0;W 40 80 42 6 8 0;W 12 40 12 14 8 100;L 82 46 20 19 48;L 52 59 24 7 50;L 40 9 18 13 14',
    'st-yahwa-1':'K 67 24 13 14;W 29 36 9 18 10 100;W 26 78 28 17 13 110;S 36 22 7 22 7;S 63 72 5 15 8;W 82 74 14 16 9 80;L 95 40 9 40 26;L 75 50 12 11 14;W 10 26 12 16 12 250',
    'st-yahwa-2':'K 52 28 9 10;W 40 20 46 20 15 250;W 40 70 42 10 13 20;W 18 50 11 15 11 100;S 83 2 6 12 5;S 33 28 5 14 7;L 81 36 15 14 50;L 83 8 9 9 45;L 18 7 8 6 18;W 14 38 14 9 12 200',
    'st-yahwa-3':'K 49 20 9 10;W 40 18 54 21 14 250;W 34 70 38 9 13 20;W 14 56 14 9 11 150;S 82 3 6 13 5;S 33 20 5 14 7;L 73 41 22 13 48;L 82 9 9 9 45;L 21 7 8 6 18;S 60 66 4 11 8',
    'st-yahwa-4':'K 45 30 7 9;K 70 18 15 11;W 18 32 20 20 15 250;W 88 46 15 17 15 290;W 26 54 24 12 13 130;W 50 72 46 8 13 0;S 43 46 4 14 8;L 70 18 19 15 34;L 31 7 8 6 18;L 91 9 8 8 45',
    'st-yahwa-5':'K 57 33 9 10;W 44 20 54 20 16 250;W 24 48 20 14 15 150;W 45 72 46 8 13 0;S 78 50 4 14 9;S 40 26 5 13 8;S 80 3 6 13 6;L 76 38 14 13 55;L 80 10 9 9 45',
    'st-yahwa-6':'K 50 25 9 10;W 34 16 34 18 15 250;W 26 64 30 13 15 170;W 20 42 10 16 12 110;W 82 70 16 10 12 30;S 80 2 6 11 5;S 35 18 5 13 7;L 79 33 24 22 60;L 20 5 8 6 18',
    'st-yahwa-7':'K 56 28 11 11;W 38 20 46 21 14 250;W 88 48 13 17 14 280;W 36 77 40 11 13 20;W 27 48 8 19 11 100;S 73 63 5 13 8;S 38 24 5 14 7;S 80 4 6 12 5;L 65 50 16 13 48;L 80 10 9 9 45;L 22 7 8 6 18',
    'scene-yahwa-twist':'K 54 29 11 12;W 42 24 54 28 15 250;W 44 76 46 13 13 20;W 30 48 8 18 11 100;S 74 59 6 13 9;S 36 28 5 15 7;S 79 3 6 13 5;L 79 33 15 14 50;L 79 9 9 9 45;L 22 6 8 6 18',
    'st-unijoa-1':'E 21 31 6 14 9;E 33 30 6 14 9;E 60 30 6 11 10;W 76 28 8 8 9 60;W 10 50 13 13 13 160;W 52 52 5 11 9 70;W 95 50 7 11 11 20;L 52 7 20 13 16;L 92 32 12 14 34;L 82 47 9 9 24;S 18 2 4 13 6;P 31 37.3 2.8 2.5 1',
    'st-unijoa-2':'E 23 27 7 17 9;E 34 26 6 18 9;E 62 29 5 16 10;W 81 25 9 9 9 60;W 11 46 14 14 13 160;W 91 43 10 13 12 20;W 50 63 46 7 9 0;L 50 41 18 13 50;S 29 41 4 9 9;S 81 41 4 8 9;L 90 17 12 9 30;P 34.6 34 2.8 2.5 1;P 58.9 35.6 2.3 2.4 4;P 68 34.7 2.8 2.5 4',
    'st-unijoa-3':'E 19 32 6 13 9;E 29 31 5 12 9;E 67 33 5 12 10;W 79 31 7 8 9 60;W 12 50 14 13 13 160;W 89 51 12 13 12 20;W 50 66 46 6 9 0;L 51 12 24 10 42;L 45 38 20 17 46;S 22 47 4 8 9;S 77 46 4 8 9;W 10 8 10 7 7 90',
    'st-unijoa-4':'E 24 35 4 7 8;E 41 38 4 6 8;W 13 48 9 9 11 160;W 55 48 5 6 9 20;W 88 46 14 13 7 90;W 8 50 9 8 6 90;W 80 14 20 7 7 90;L 70 38 18 24 45;L 80 14 14 7 38;L 58 9 9 8 18;L 90 42 12 8 26',
    'st-unijoa-5':'E 21 27 6 14 9;E 29 26 5 14 9;E 60 30 5 9 11;E 69 30 5 9 11;W 9 46 12 13 14 160;W 88 45 11 11 13 20;W 45 62 42 6 9 0;W 65 12 8 7 9 20;W 45 18 14 6 9 0;L 65 12 10 9 40;L 78 39 7 7 28;S 27 38 4 9 9;L 92 25 9 9 30;P 32.5 29 2.6 2.3 1',
    'st-unijoa-6':'E 18 29 5 12 10;E 27 28 4 12 10;E 64 27 5 13 10;W 80 23 7 8 9 60;W 10 46 11 11 14 160;W 93 45 8 12 12 20;W 50 62 46 7 9 0;L 50 14 32 16 55;L 60 34 13 12 55;L 92 20 9 8 30;W 6 8 9 7 7 90;P 28.7 31 2.4 2.1 1;P 35.8 29.3 1.9 1.9 1;P 64.7 29.3 2.4 2.1 4;P 73.7 28.5 2.4 2.1 4',
    'st-unijoa-7':'E 26 27 6 17 9;E 39 25 6 17 9;E 59 27 5 16 10;W 80 22 8 8 9 60;W 11 46 13 14 13 160;W 91 46 9 12 12 20;W 50 65 46 7 9 0;L 54 43 17 14 46;S 30 40 5 9 9;S 76 39 4 8 9;L 8 25 11 9 30;P 38 31.4 2.8 2.5 1'
  };
  var T = { K:0, W:1, S:2, E:3, L:4, P:5 }, N = 18, FPS = 30;
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D s;uniform float t,h,g;uniform int n;uniform vec4 A[18],B[18];' +
    'void main(){vec2 p=vec2(v.x,v.y*h),d=vec2(0.),e=vec2(0.);float keep=1.,li=0.;vec2 q=p;' +
    'for(int i=0;i<18;i++){if(i>=n)break;vec4 a=A[i],b=B[i];vec2 c=vec2(a.x,a.y*h),r=vec2(a.z,a.w*h);float f=float(i)*2.4+b.w;' +
      'if(b.x<.5){keep*=smoothstep(.75,1.35,length((p-c)/r));}' +
      'else if(b.x<1.5){float m=1.-smoothstep(.25,1.,length((p-c)/r));if(m>0.){vec2 u=vec2(cos(b.z),sin(b.z)),w=vec2(-u.y,u.x);float k=dot(p,u);' +
        'd+=m*b.y*(w*(.7*sin(k*17.-t*1.7+f)+.35*sin(k*29.-t*2.5+dot(p,w)*8.+f))+u*.45*sin(k*10.-t*1.2+f));}}' +
      'else if(b.x<3.5){float sg=b.x<2.5?1.:-1.,y=(p.y-c.y)*sg/r.y,x=abs(p.x-c.x)/r.x;if(y>0.&&y<1.4&&x<1.5){float m=smoothstep(0.,.3,y)*(1.-smoothstep(1.,1.35,y))*(1.-smoothstep(.75,1.45,x));float z;' +
        'if(sg>0.)z=sin(t*1.5+f)+.3*sin(t*2.7+f);else{float j=fract(t*.13+f*.37);z=.45*sin(t*1.1+f)+1.6*sin(j*70.)*exp(-j*24.);}e.x+=m*b.y*z*pow(y,1.2)*r.y;}}' +
      'else if(b.x<4.5){float m=1.-smoothstep(.1,1.,length((p-c)/r));li+=m*b.y*(.55+.3*sin(t*1.9+f)+.18*sin(t*4.3+f*2.)+.1*sin(t*9.1+f));}' +
      'else{float j=fract(t/4.6+b.w*.13);float k=1.-smoothstep(0.,.018,j)*(1.-smoothstep(.026,.05,j));vec2 z=(p-c)/r;float l=length(z);if(l<1.){float o=1./max(k,.12),R=sqrt(1.-z.x*z.x),yy=abs(z.y);float ny=min(yy*o,max(yy,R));q.y=c.y+sign(z.y)*ny*r.y;}}' +
    '}' +
    'vec2 uv=q-(d*keep+e)*g;uv.y/=h;vec3 o=texture2D(s,clamp(uv,.001,.999)).rgb;float lu=dot(o,vec3(.3,.6,.1));o+=o*lu*li*g*(1.-o*.6);gl_FragColor=vec4(o,1.);}';
  var gl, cv, loc = {}, items = [], raf = 0, last = 0, slow = 0, frames = 0, dead = false, io = null, tex = {}, t0 = 0;
  function rx(im){ var m = /\/([\w-]+)\.webp/.exec(im.currentSrc || im.src || ''); return m && MAP[m[1]] ? m[1] : ''; }
  function off(){ return dead || document.documentElement.getAttribute('data-perf') === 'lite' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function init(){
    if (gl) return true;
    cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280;
    var o = { alpha:false, antialias:false, depth:false, powerPreference:'low-power', failIfMajorPerformanceCaveat:!window.__aliveSoft };
    try { gl = cv.getContext('webgl', o); } catch(e){}
    if (!gl) { dead = true; return false; }
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(x){ var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)){ dead = true; gl = null; return false; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['t', 'h', 'g', 'n', 'A', 'B'].forEach(function(k){ loc[k] = gl.getUniformLocation(pr, k); });
    cv.addEventListener('webglcontextlost', kill);
    return true;
  }
  function kill(){ dead = true; cancelAnimationFrame(raf); raf = 0; items.forEach(function(o){ o.c.remove(); }); items = []; tex = {}; }
  function parse(k){
    var L = MAP[k].split(';').slice(0, N), A = new Float32Array(N * 4), B = new Float32Array(N * 4);
    L.forEach(function(l, i){ var x = l.split(' '), ty = T[x[0]]; for (var j = 0; j < 4; j++) A[i * 4 + j] = +x[j + 1] / 100;
      B[i * 4] = ty; B[i * 4 + 1] = (+x[5] || 0) / (ty === 1 ? 1000 : 100); B[i * 4 + 2] = (+x[6] || 0) * Math.PI / 180; B[i * 4 + 3] = ty === 5 ? k.length * 1.7 + +x[5] : k.length; });
    return { n:L.length, A:A, B:B };
  }
  function texture(im, k){
    if (tex[k]) return tex[k];
    var ks = Object.keys(tex); if (ks.length > 9){ var use = {}; items.forEach(function(o){ if (o.vis) use[o.k] = 1; }); ks.forEach(function(x){ if (!use[x]){ gl.deleteTexture(tex[x]); delete tex[x]; } }); }
    var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function(p){ gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); return (tex[k] = x);
  }
  /* 캔버스를 그림과 똑같은 자리·자르기·가림막으로 겹친다. 그림에 걸린 확대 움직임도 같은 시각으로 맞춘다 */
  function place(o){
    var im = o.im, s = getComputedStyle(im), c = o.c.style;
    c.left = im.offsetLeft + 'px'; c.top = im.offsetTop + 'px'; c.width = im.offsetWidth + 'px'; c.height = im.offsetHeight + 'px';
    c.objectFit = s.objectFit; c.objectPosition = s.objectPosition; c.borderRadius = s.borderRadius; c.transformOrigin = s.transformOrigin; c.zIndex = s.zIndex;
    var mk = s.maskImage || s.webkitMaskImage; if (mk && mk !== 'none'){ c.webkitMaskImage = mk; c.maskImage = mk; }
    if (s.animationName && s.animationName !== 'none' && im.getAnimations){ c.animation = s.animation;
      var a = im.getAnimations(), b = o.c.getAnimations(); a.forEach(function(x, i){ if (b[i]) try { b[i].currentTime = x.currentTime; } catch(e){} }); }
    var d = Math.min(2, window.devicePixelRatio || 1), w = im.naturalWidth, h = im.naturalHeight, sc = Math.min(1, 720 / w, 1280 / h, Math.max(im.offsetWidth / w, im.offsetHeight / h) * d);
    var W = Math.max(2, Math.round(w * sc)), H = Math.max(2, Math.round(h * sc)); if (o.c.width !== W || o.c.height !== H){ o.c.width = W; o.c.height = H; }
  }
  function draw(o, t){
    var W = o.c.width, H = o.c.height, x = texture(o.im, o.k); if (!o.t0) o.t0 = t;
    gl.viewport(0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.uniform1f(loc.t, t); gl.uniform1f(loc.h, o.im.naturalHeight / o.im.naturalWidth); gl.uniform1f(loc.g, Math.min(1, (t - o.t0) / 1.2)); gl.uniform1i(loc.n, o.p.n); gl.uniform4fv(loc.A, o.p.A); gl.uniform4fv(loc.B, o.p.B);
    gl.drawArrays(gl.TRIANGLES, 0, 3); o.x.drawImage(cv, 0, 1280 - H, W, H, 0, 0, W, H);
    if (!o.on){ o.on = 1; o.c.classList.add('on'); }
  }
  function tick(now){
    raf = 0; if (dead) return;
    items = items.filter(function(o){ if (o.im.isConnected) return true; o.c.remove(); if (io) io.unobserve(o.im); return false; });
    var live = items.filter(function(o){ return o.vis; }); if (!live.length) return;
    raf = requestAnimationFrame(tick);
    var dt = now - last; if (dt < 1000 / FPS - 4) return; last = now;
    /* 느린 기기 확인: 그림을 움직이는 동안 초당 14장도 안 나오는 상태가 이어지면 움직임만 끈다 */
    if (dt < 1000 && !window.__aliveSoft){ frames++; if (dt > 70) slow++; if (frames >= 60){ if (slow > 36) return kill(); frames = slow = 0; } }
    var t = (now - t0) / 1000 % 3600; live.forEach(function(o){ try { draw(o, t); } catch(e){ o.vis = false; o.c.remove(); } });
  }
  function wake(){ if (!raf && !dead){ last = 0; raf = requestAnimationFrame(tick); } }
  function add(im){
    var k = rx(im); if (!k || im.dataset.lv || !im.parentNode || im.closest('.mrg,.foxld,.galit')) return; im.dataset.lv = 1;
    function go(){
      if (!im.isConnected || off() || im.offsetWidth < 90 || !im.naturalWidth || !init()) return;
      var c = document.createElement('canvas'); c.className = 'lv'; c.setAttribute('aria-hidden', 'true');
      var o = { im:im, k:k, c:c, x:c.getContext('2d'), p:parse(k), vis:!io };
      if (getComputedStyle(im.parentNode).position === 'static') im.parentNode.style.position = 'relative';
      im.insertAdjacentElement('afterend', c); place(o); items.push(o); im._lv = o; if (!t0) t0 = performance.now();
      if (io) io.observe(im); wake();
    }
    if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once:true });
  }
  if (window.IntersectionObserver) io = new IntersectionObserver(function(es){ es.forEach(function(e){ var o = e.target._lv; if (!o) return; if (e.isIntersecting && !o.vis) place(o); o.vis = e.isIntersecting; }); wake(); }, { rootMargin:'40px' });
  var rs = 0; window.addEventListener('resize', function(){ clearTimeout(rs); rs = setTimeout(function(){ items.forEach(place); }, 200); });
  return { scan:function(root){ if (off()) return; root.querySelectorAll('img').forEach(add); } };
})();
