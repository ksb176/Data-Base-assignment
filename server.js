const express = require('express');
const app = express();
const db = require('./db'); // db.js 파일 불러오기

// 설정
app.set('view engine', 'ejs'); 
app.use(express.urlencoded({ extended: true })); // 폼 데이터 처리용

// 1. 목록 보기 및 검색
app.get('/', (req, res) => {
    const keyword = req.query.keyword;
    let sql = "SELECT * FROM board ORDER BY id DESC"; // 기본: 최신순 정렬
    let params = [];

    // 검색어가 있으면 쿼리 변경
    if (keyword) {
        sql = "SELECT * FROM board WHERE title LIKE ? ORDER BY id DESC";
        params = ['%' + keyword + '%'];
    }

    db.query(sql, params, (err, result) => {
        if (err) console.error(err);
        // 검색어(keyword)도 화면에 같이 전달
        res.render('list', { data: result, keyword: keyword });
    });
});

// 2. 글쓰기 화면 (GET)
app.get('/write', (req, res) => {
    res.render('write');
});

// 3. 글 작성 저장 (POST)
app.post('/write', (req, res) => {
    const { title, writer, content } = req.body;
    const sql = "INSERT INTO board (title, writer, content) VALUES (?, ?, ?)";
    
    db.query(sql, [title, writer, content], (err) => {
        if (err) console.error(err);
        res.redirect('/'); // 목록으로 이동
    });
});

// 4. 상세 보기 (조회수 증가 + 본문)
app.get('/view/:id', (req, res) => {
    const id = req.params.id;
    // 조회수 1 증가
    db.query("UPDATE board SET hit = hit + 1 WHERE id = ?", [id], () => {
        // 상세 내용 가져오기
        db.query("SELECT * FROM board WHERE id = ?", [id], (err, result) => {
            if (err) console.error(err);
            res.render('view', { post: result[0] });
        });
    });
});

// 5. 수정 화면 (GET)
app.get('/edit/:id', (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM board WHERE id = ?", [id], (err, result) => {
        if (err) console.error(err);
        res.render('edit', { post: result[0] });
    });
});

// 6. 수정 내용 저장 (POST)
app.post('/edit/:id', (req, res) => {
    const id = req.params.id;
    const { title, writer, content } = req.body;
    const sql = "UPDATE board SET title = ?, writer = ?, content = ? WHERE id = ?";

    db.query(sql, [title, writer, content, id], (err) => {
        if (err) console.error(err);
        res.redirect('/view/' + id); // 상세 페이지로 이동
    });
});

// 7. 삭제 (GET)
app.get('/delete/:id', (req, res) => {
    const id = req.params.id;
    db.query("DELETE FROM board WHERE id = ?", [id], (err) => {
        if (err) console.error(err);
        res.redirect('/'); // 목록으로 이동
    });
});

// 서버 실행
app.listen(3000, () => {
    console.log('서버가 실행되었습니다.: http://localhost:3000');
});