require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,          // 서버 정보
    GatewayIntentBits.GuildMembers,    // 멤버 정보 (역할 부여하려면 필요)
    GatewayIntentBits.GuildMessages,   // 메시지 이벤트
    GatewayIntentBits.MessageContent   // 메시지 내용 읽기 (!길드등록 같은 명령어)
  ]
});

client.once('clientReady', () => {
  console.log(`✅ 로그인 완료: ${client.user.tag}`);
});

const PREFIX = '!'; // 명령어 앞에 붙는 기호: !길드등록 처럼

client.on('messageCreate', async (message) => {
  // 봇이 보낸 건 무시
  if (message.author.bot) return;

  // !로 시작 안 하면 무시
  if (!message.content.startsWith(PREFIX)) return;

  // "!길드등록 천명" → command = 길드등록 / args = ["천명"]
  const [command, ...args] = message.content
    .slice(PREFIX.length)
    .trim()
    .split(/\s+/);

  if (command === '길드등록') {
    const guildName = args.join(' ').trim();

    if (!guildName) {
      return message.reply('사용법: `!길드등록 [길드이름]`\n예: `!길드등록 천명`');
    }

    // 서버 안이 아니면 무시 (DM에서 못 쓰게)
    if (!message.guild) {
      return message.reply('서버 안에서만 사용할 수 있어요.');
    }

    const guild = message.guild;

    // 같은 이름의 역할이 이미 있는지 찾기
    let role = guild.roles.cache.find(r => r.name === guildName);

    // 없으면 새로 생성
    if (!role) {
      try {
        role = await guild.roles.create({
          name: guildName,
          color: 0x00ff99, // 길드 역할 색 (원하면 바꿔도 됨)
          reason: `길드 자동 등록: ${guildName}`,
        });
      } catch (error) {
        console.error('역할 생성 오류:', error);
        return message.reply('역할을 만들지 못했어요. 봇 역할에 "역할 관리(Manage Roles)" 권한이 있는지 확인해주세요!');
      }
    }

    // 유저에게 그 역할 부여
    try {
      await message.member.roles.add(role, '길드 자동 등록');
      return message.reply(`\`${guildName}\` 길드로 등록했어요!`);
    } catch (error) {
      console.error('역할 부여 오류:', error);
      return message.reply('역할을 부여하지 못했어요.\n1) 봇 역할이 길드 역할보다 위에 있는지\n2) 봇에게 "역할 관리" 권한이 있는지 확인해주세요!');
    }
  }
});

client.login(process.env.TOKEN);
