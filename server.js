const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ✅ mảng dùng chung (400 ô)
let gridData = Array(400).fill("");

// ✅ đường dẫn tuyệt đối tới thư mục public
const publicPath = path.join(__dirname, "public");

// serve file tĩnh
app.use(express.static(publicPath));

// ✅ fix lỗi Cannot GET /
app.get("/", (req, res) => {
    res.sendFile(path.join(publicPath, "index.html"));
});

// socket realtime
io.on("connection", (socket) => {
    console.log("User vào");

    // gửi dữ liệu hiện tại
    socket.emit("loadData", gridData);

    // khi sửa ô
    socket.on("editCell", ({ index, value }) => {
        gridData[index] = value;

        // gửi cho tất cả
        io.emit("updateCell", { index, value });
    });

    socket.on("disconnect", () => {
        console.log("User thoát");
    });
});

// chạy server
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server chạy tại: http://localhost:${PORT}`);
});