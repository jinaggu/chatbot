const mongoose = require('mongoose');
const express = require('express');
const app = express();

app.use(express.json());

/**
 * ✅ MongoDB 연결
 */
mongoose.connect('mongodb://127.0.0.1:27017/chatbot')
  .then(() => console.log("✅ MongoDB 연결 성공"))
  .catch(err => console.error("❌ MongoDB 연결 실패:", err));

/**
 * ✅ 유저 스키마
 */
const UserSchema = new mongoose.Schema({
  name: String,
  exp: { type: Number, default: 0 },
  chatCount: { type: Number, default: 0 },
  level: { type: Number, default: 1 }
});

const User = mongoose.model('User', UserSchema);

/**
 * ✅ 경험치 증가 함수
 */
async function addUserData(username) {
  let user = await User.findOne({ name: username });

  if (!user) {
    user = new User({ name: username });
  }

  user.exp += 10;
  user.chatCount += 1;
  user.level = Math.floor(user.exp / 100) + 1;

  await user.save();

  return user;
}

// 테스트용 라우터
app.get('/', (req, res) => {
  res.send("서버 정상 작동");
});

// 서버 실행 (핵심!)
app.listen(3000, () => {
  console.log("서버 실행됨 - 3000 포트");
});

app.get('/bot', async (req, res) => {
    const msg = req.query.msg;
    const sender = req.query.sender || "익명";

    try {
        // 채팅할 때마다 경험치 증가
        const user = await addUserData(sender);

        // 공통 파싱
        if (msg == "" || msg == undefined) { res.send("알 수 없는 명령어입니다"); }
        const parts = msg.trim().split(" ");
        const command = parts[0];   // @날씨
        const arg = parts.slice(1).join(" "); // 서울

        // ===== 명령어 처리 =====

        // 레벨 확인
        if (msg === "@레벨") {
            return res.send(
                `🎖 ${sender}\n레벨: ${user.level}\nEXP: ${user.exp}`
            );
        }

        // 🍚 아침 추천
        if (command === "@아침") {
            const menu = ["토스트", "계란밥", "시리얼", "김밥", "샌드위치"];
            const pick = menu[Math.floor(Math.random() * menu.length)];

            return res.send("🍚 아침 추천: " + pick);
        }

        // 🌤️ 날씨
        if (command === "@날씨") {
            const city = arg || "서울";

            // 지금은 테스트용
            return res.send(`🌤️ ${city} 날씨: 맑음 ☀️ (테스트)`);
        }

        // 🎱 로또
        if (command === "@로또") {
            const numbers = Array.from({ length: 6 }, () =>
                Math.floor(Math.random() * 45) + 1
            );

            return res.send("🎱 로또 번호: " + numbers.join(", "));
        }
    } catch (err) {
        console.error(err);
        return res.send("서버 오류");
    }

    // 기본 응답
    return res.send("알 수 없는 명령어입니다");
});

