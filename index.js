require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  Partials,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message, Partials.GuildMember]
});

// =======================
// .env 값들
// =======================
const TOKEN = process.env.TOKEN;

const VERIFY_CHANNEL_ID = process.env.VERIFY_CHANNEL_ID;
const JOB_CHANNEL_ID = process.env.JOB_CHANNEL_ID;
const GUILD_CHANNEL_ID = process.env.GUILD_CHANNEL_ID;

const VERIFIED_ROLE_ID = process.env.VERIFIED_ROLE_ID;
const STAFF_ROLE_ID = process.env.STAFF_ROLE_ID;

// =======================
// 아이온 직업 목록 (원하면 이름 바꿔도 됨)
// =======================
const AION_JOBS = [
  { label: '검성', value: '검성' },
  { label: '수호성', value: '수호성' },
  { label: '치유성', value: '치유성' },
  { label: '호법성', value: '호법성' },
  { label: '궁성', value: '궁성' },
  { label: '살성', value: '살성' },
  { label: '마도성', value: '마도성' },
  { label: '정령성', value: '정령성' },
  { label: '기갑성', value: '기갑성' },
  { label: '음유성', value: '음유성' },
  { label: '사도성', value: '사도성' },
];

// =======================
// 공통: 권한 체크 함수
// =======================
function isStaff(member) {
  if (!member) return false;
  if (STAFF_ROLE_ID && member.roles.cache.has(STAFF_ROLE_ID)) return true;
  if (member.permissions.has(PermissionsBitField.Flags.ManageGuild)) return true;
  if (member.permissions.has(PermissionsBitField.Flags.Administrator)) return true;
  return false;
}

// =======================
// 봇 준비 완료
// =======================
client.once('ready', () => {
  console.log(`✅ 로그인 완료: ${client.user.tag}`);
});

// =======================
// 1) 인증 패널 생성 (!인증패널)
// =======================
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  const content = message.content.trim();

  // -------------------
  // 명령어: !인증패널
  // -------------------
  if (content.startsWith('!인증패널')) {
    if (!isStaff(message.member)) {
      return message.reply('이 명령어는 운영진/관리자만 사용할 수 있어요.');
    }

    if (VERIFY_CHANNEL_ID && message.channel.id !== VERIFY_CHANNEL_ID) {
      return message.reply('이 명령어는 아리엘-인증센터 채널에서만 사용해 주세요!');
    }

    await message.delete().catch(() => {});

    const embed = new EmbedBuilder()
      .setTitle('🛡 아리엘 인증센터')
      .setDescription(
        [
          '여기는 **인게임 스크린샷으로 인증**하는 곳입니다.',
          '',
          '1️⃣ 아래 **[인증 시작하기]** 버튼을 눌러 주세요.',
          '2️⃣ 자동으로 생성된 비공개 스레드에서 안내에 따라 스크린샷을 올려 주세요.',
          '3️⃣ 운영진이 확인 후 **승인 / 거절** 처리합니다.',
          '',
          '🔒 인증 요청 글은 **본인과 운영진만 볼 수 있습니다.**'
        ].join('\n')
      )
      .setColor(0x5865f2);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('start_verify')
        .setLabel('인증 시작하기')
        .setStyle(ButtonStyle.Primary)
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    console.log('✅ 인증 패널 생성 완료');
    return;
  }

  // -------------------
  // 명령어: !직업패널
  // -------------------
  if (content.startsWith('!직업패널')) {
    if (!isStaff(message.member)) {
      return message.reply('이 명령어는 운영진/관리자만 사용할 수 있어요.');
    }

    if (JOB_CHANNEL_ID && message.channel.id !== JOB_CHANNEL_ID) {
      return message.reply('이 명령어는 직업-선택 채널에서만 사용해 주세요!');
    }

    await message.delete().catch(() => {});

    const embed = new EmbedBuilder()
      .setTitle('⚔ 직업 역할 선택')
      .setDescription(
        [
          '아래 선택창에서 **본인의 직업을 선택**해 주세요.',
          '',
          '변경하고 싶을 때는 다시 선택하면 이전 직업 역할은 제거되고 새 직업 역할만 남습니다.'
        ].join('\n')
      )
      .setColor(0xf1c40f);

    const select = new StringSelectMenuBuilder()
      .setCustomId('job_select')
      .setPlaceholder('직업을 선택해 주세요')
      .addOptions(
        AION_JOBS.map((job) => ({
          label: job.label,
          value: job.value,
          description: `${job.label} 직업 역할을 부여합니다.`
        }))
      );

    const row = new ActionRowBuilder().addComponents(select);

    await message.channel.send({ embeds: [embed], components: [row] });
    console.log('✅ 직업 패널 생성 완료');
    return;
  }

  // -------------------
  // 명령어: !길드패널
  // -------------------
  if (content.startsWith('!길드패널')) {
    if (!isStaff(message.member)) {
      return message.reply('이 명령어는 운영진/관리자만 사용할 수 있어요.');
    }

    if (GUILD_CHANNEL_ID && message.channel.id !== GUILD_CHANNEL_ID) {
      return message.reply('이 명령어는 길드-등록 채널에서만 사용해 주세요!');
    }

    await message.delete().catch(() => {});

    const embed = new EmbedBuilder()
      .setTitle('🏰 길드 등록')
      .setDescription(
        [
          '아래 **[길드 등록하기]** 버튼을 눌러 주세요.',
          '',
          '모달이 열리면:',
          '• 인게임 길드 이름을 정확히 입력해 주세요.',
          '',
          '등록하면 해당 이름으로 **[길드] 역할**이 생성/지정되고, 본인에게 부여됩니다.'
        ].join('\n')
      )
      .setColor(0x3498db);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('open_guild_modal')
        .setLabel('길드 등록하기')
        .setStyle(ButtonStyle.Primary)
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    console.log('✅ 길드 패널 생성 완료');
    return;
  }
});

// =======================
// 2) interactionCreate
// =======================
client.on('interactionCreate', async (interaction) => {
  // ===================
  // [버튼] 처리
  // ===================
  if (interaction.isButton()) {
    const { customId } = interaction;

    // -----------------------
    // [유저] 인증 시작 버튼
    // -----------------------
    if (customId === 'start_verify') {
      if (VERIFY_CHANNEL_ID && interaction.channelId !== VERIFY_CHANNEL_ID) {
        return interaction.reply({
          content: '이 버튼은 아리엘-인증센터에서만 사용할 수 있어요.',
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (VERIFIED_ROLE_ID && member.roles.cache.has(VERIFIED_ROLE_ID)) {
        return interaction.reply({
          content: '이미 인증이 완료된 회원이에요! 🎉',
          ephemeral: true
        });
      }

      // 이미 진행 중인 인증 스레드가 있는지 확인
      const existing = interaction.channel.threads.cache.find(
        (t) =>
          t.ownerId === client.user.id &&
          t.name.includes(interaction.user.id) &&
          !t.archived
      );

      if (existing) {
        return interaction.reply({
          content: `이미 진행 중인 인증 스레드가 있어요! → <#${existing.id}>`,
          ephemeral: true
        });
      }

      // 비공개 스레드 생성
      const threadName = `인증-${interaction.user.username}-${interaction.user.id}`;
      const thread = await interaction.channel.threads.create({
        name: threadName,
        autoArchiveDuration: 1440, // 24시간
        type: ChannelType.PrivateThread,
        reason: `인증 스레드 생성: ${interaction.user.tag}`
      });

      await thread.members.add(interaction.user.id);

      const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`verify_approve_${interaction.user.id}`)
          .setLabel('✅ 승인')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`verify_reject_${interaction.user.id}`)
          .setLabel('❌ 거절')
          .setStyle(ButtonStyle.Danger)
      );

      await thread.send({
        content: `<@${interaction.user.id}> 님, 아리엘에 오신 것을 환영합니다!`,
        embeds: [
          new EmbedBuilder()
            .setTitle('📸 인증 방법 안내')
            .setDescription(
              [
                '1️⃣ **인게임 캐릭터 정보창**이 보이도록 스크린샷을 찍어 주세요.',
                '2️⃣ 이 스레드에 **스크린샷 파일을 그대로 첨부**해 주세요.',
                '3️⃣ 운영진이 확인 후 승인/거절을 처리합니다.',
                '',
                '⚠️ 본 스레드는 **회원님과 운영진만 볼 수 있습니다.**'
              ].join('\n')
            )
            .setColor(0x2ecc71)
        ],
        components: [controlRow]
      });

      await interaction.reply({
        content: `인증을 위한 비공개 스레드를 열어드렸어요! → <#${thread.id}>`,
        ephemeral: true
      });

      return;
    }

    // -----------------------
    // [운영진] 인증 승인/거절 버튼
    // -----------------------
    if (customId.startsWith('verify_approve_') || customId.startsWith('verify_reject_')) {
      const clicker = await interaction.guild.members.fetch(interaction.user.id);
      if (!isStaff(clicker)) {
        return interaction.reply({ content: '이 버튼은 운영진만 사용할 수 있어요.', ephemeral: true });
      }

      const [, action, targetId] = customId.split('_');
      const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);

      if (!targetMember) {
        return interaction.reply({ content: '해당 유저를 찾을 수 없어요.', ephemeral: true });
      }

      if (action === 'approve') {
        if (VERIFIED_ROLE_ID && !targetMember.roles.cache.has(VERIFIED_ROLE_ID)) {
          await targetMember.roles.add(VERIFIED_ROLE_ID).catch(console.error);
        }

        await interaction.reply({ content: `✅ <@${targetId}> 님 인증을 승인했습니다.`, ephemeral: false });

        if (interaction.channel.isThread()) {
          await interaction.channel.send('✅ 인증이 승인되어 스레드를 종료합니다.');
          await interaction.channel.setArchived(true).catch(() => {});
        }

        await targetMember
          .send('✅ 아리엘 서버에서 인증이 승인되었습니다! 즐거운 시간 보내세요 :)')
          .catch(() => {});
        return;
      }

      if (action === 'reject') {
        await interaction.reply({ content: `❌ <@${targetId}> 님 인증을 거절했습니다.`, ephemeral: false });

        if (interaction.channel.isThread()) {
          await interaction.channel.send('❌ 인증이 거절되어 스레드를 종료합니다.');
          await interaction.channel.setArchived(true).catch(() => {});
        }

        await targetMember
          .send('❌ 아리엘 서버에서 인증이 거절되었습니다. 궁금한 점이 있다면 운영진에게 문의해 주세요.')
          .catch(() => {});
        return;
      }
    }

    // -----------------------
    // 길드 등록 모달 열기 버튼
    // -----------------------
    if (customId === 'open_guild_modal') {
      if (GUILD_CHANNEL_ID && interaction.channelId !== GUILD_CHANNEL_ID) {
        return interaction.reply({
          content: '이 버튼은 길드-등록 채널에서만 사용할 수 있어요.',
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId('guild_register_modal')
        .setTitle('길드 등록');

      const guildNameInput = new TextInputBuilder()
        .setCustomId('guild_name')
        .setLabel('인게임 길드 이름을 입력해 주세요')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('예: 아리엘수호대')
        .setRequired(true)
        .setMaxLength(32);

      const firstRow = new ActionRowBuilder().addComponents(guildNameInput);
      modal.addComponents(firstRow);

      await interaction.showModal(modal);
      return;
    }
  }

  // ===================
  // [셀렉트 메뉴] 직업 선택
  // ===================
  if (interaction.isStringSelectMenu()) {
    const { customId } = interaction;
    if (customId === 'job_select') {
      if (JOB_CHANNEL_ID && interaction.channelId !== JOB_CHANNEL_ID) {
        return interaction.reply({
          content: '이 선택창은 직업-선택 채널에서만 사용할 수 있어요.',
          ephemeral: true
        });
      }

      const selected = interaction.values[0]; // 선택된 직업 값
      const member = await interaction.guild.members.fetch(interaction.user.id);

      // 서버에 존재하는 직업 역할들 찾기
      const jobRoleNames = AION_JOBS.map((j) => j.value);
      const guildRoles = await interaction.guild.roles.fetch();
      const jobRoles = guildRoles.filter((r) => jobRoleNames.includes(r.name));

      // 1) 기존 직업 역할들 제거
      const userJobRoles = member.roles.cache.filter((r) => jobRoleNames.includes(r.name));
      for (const [id, role] of userJobRoles) {
        await member.roles.remove(role).catch(() => {});
      }

      // 2) 선택한 직업 역할 찾거나 없으면 생성
      let targetRole = jobRoles.find((r) => r.name === selected);
      if (!targetRole) {
        targetRole = await interaction.guild.roles.create({
          name: selected,
          permissions: [], // 권한 없음
          mentionable: true,
          reason: `직업 역할 자동 생성: ${selected}`
        }).catch((e) => {
          console.error(e);
          return null;
        });
      }

      if (!targetRole) {
        return interaction.reply({
          content: '역할 생성 중 오류가 발생했어요. 운영진에게 문의해 주세요.',
          ephemeral: true
        });
      }

      await member.roles.add(targetRole).catch(() => {});

      return interaction.reply({
        content: `직업 역할이 **${selected}**(으)로 설정되었습니다.`,
        ephemeral: true
      });
    }
  }

  // ===================
  // [모달] 길드 등록
  // ===================
  if (interaction.isModalSubmit()) {
    if (interaction.customId === 'guild_register_modal') {
      const guildNameRaw = interaction.fields.getTextInputValue('guild_name');
      const guildName = guildNameRaw.trim();

      if (!guildName) {
        return interaction.reply({
          content: '길드 이름이 비어 있습니다. 다시 시도해 주세요.',
          ephemeral: true
        });
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      const roleName = `[길드] ${guildName}`;

      const guildRoles = await interaction.guild.roles.fetch();
      let guildRole = guildRoles.find((r) => r.name === roleName);

      if (!guildRole) {
        guildRole = await interaction.guild.roles.create({
          name: roleName,
          permissions: [], // 권한 없음
          mentionable: true,
          reason: `길드 역할 생성: ${guildName}`
        }).catch((e) => {
          console.error(e);
          return null;
        });
      }

      if (!guildRole) {
        return interaction.reply({
          content: '길드 역할 생성 중 오류가 발생했어요. 운영진에게 문의해 주세요.',
          ephemeral: true
        });
      }

      await member.roles.add(guildRole).catch(() => {});

      await interaction.reply({
        content: `✅ 인게임 길드 **${guildName}** 등록 완료!\n해당 길드 역할: <@&${guildRole.id}> 이(가) 부여되었습니다.`,
        ephemeral: true
      });

      return;
    }
  }
});

client.login(TOKEN);
