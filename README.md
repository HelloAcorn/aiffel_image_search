# aiffel_image_search

AIFFEL LangGraph 학습 노트용 도트 GIF를 키워드로 찾아보는 정적 사이트입니다.

- 사이트: https://helloacorn.github.io/aiffel_image_search/
- 빌드 도구 없음: `index.html` + `search.js` + `style.css` + `gifs.js` + `gifs/`
- `index.html`을 그냥 더블클릭해서 열어도 검색이 됩니다.

## GIF 추가하기

1. `gifs/` 폴더에 GIF 파일을 넣습니다.
2. `gifs.js`의 `window.GIFS` 배열에 항목을 하나 추가합니다.

```js
{
  "file": "my.gif",
  "node": "6-1 LangGraph",
  "title": "제목",
  "keywords": ["키워드1", "keyword2"],
  "description": "설명"
}
```

`node`는 이 GIF가 쓰인 AIFFEL 노드이며 카드 위에 표시됩니다. `keywords`와 `file`은 검색에만 쓰이고 화면에는 나오지 않습니다.

검색은 브라우저 안에서만 돕니다. 검색어를 제목·키워드·노드·설명·파일명과 비교해(부분 일치, 비슷한 글자 묶음 포함) 점수가 높은 순으로 보여 줍니다.
