/* Reading plan only — the Bible text stays in the printed book, not on the site. */
export type Part = { id: string; station: number; book: string; ref: string };
export type Day = { day: number; wd: string; parts: Part[] };

export const WEEK_DAYS: Day[] = [
 {
  "day": 1,
  "wd": "السبت",
  "parts": [
   {
    "id": "d1s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ١:١-٢٥"
   },
   {
    "id": "d1s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ١-٢"
   },
   {
    "id": "d1s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ١"
   }
  ]
 },
 {
  "day": 2,
  "wd": "الأحد",
  "parts": [
   {
    "id": "d2s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ١:٢٦-٥٦"
   },
   {
    "id": "d2s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ٣-٥"
   },
   {
    "id": "d2s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٢"
   }
  ]
 },
 {
  "day": 3,
  "wd": "الاثنين",
  "parts": [
   {
    "id": "d3s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ١:٥٧-٨٠"
   },
   {
    "id": "d3s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ٦-٧"
   },
   {
    "id": "d3s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٣"
   }
  ]
 },
 {
  "day": 4,
  "wd": "الثلاثاء",
  "parts": [
   {
    "id": "d4s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ٢:١-٢٠"
   },
   {
    "id": "d4s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ٨-١٠"
   },
   {
    "id": "d4s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٤"
   }
  ]
 },
 {
  "day": 5,
  "wd": "الأربعاء",
  "parts": [
   {
    "id": "d5s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ٢:٢١-٥٢"
   },
   {
    "id": "d5s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ١١"
   },
   {
    "id": "d5s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٥"
   }
  ]
 },
 {
  "day": 6,
  "wd": "الخميس",
  "parts": [
   {
    "id": "d6s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ٣:١-٢٠"
   },
   {
    "id": "d6s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ١٢"
   },
   {
    "id": "d6s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٦"
   }
  ]
 },
 {
  "day": 7,
  "wd": "الجمعة",
  "parts": [
   {
    "id": "d7s1",
    "station": 1,
    "book": "لوقا",
    "ref": "لوقا ٣:٢١-٣٨"
   },
   {
    "id": "d7s2",
    "station": 2,
    "book": "تكوين",
    "ref": "تكوين ١٣-١٤"
   },
   {
    "id": "d7s3",
    "station": 3,
    "book": "مزامير",
    "ref": "مزامير ٧"
   }
  ]
 }
];
