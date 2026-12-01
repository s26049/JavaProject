import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Presentation, PresentationFile } from '@oai/artifact-tool';

const workspaceDir = 'C:/Users/master/IdeaProjects/NOGC';
const skillDir = 'C:/Users/master/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const buildDir = path.join(workspaceDir, '.codex-build');
const stageDir = path.join(buildDir, 'stage');
const outputDir = path.join(workspaceDir, 'presentation-output');
const finalPath = path.join(outputDir, '마피아_게임_흐름별_코드_해설.pptx');
await fs.mkdir(stageDir, { recursive: true });
await fs.mkdir(outputDir, { recursive: true });

const ppt = Presentation.create({ slideSize: { width: 1280, height: 720 } });
const C = { bg: '#101927', fg: '#F1F5F9', muted: '#BAC7D6', accent: '#5EEAD4', sub: '#26364A', line: '#38516A' };
const font = 'Malgun Gothic';
function shape(slide, text, x, y, w, h, size, color=C.fg, bold=false) {
  const s=slide.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{style:'solid',fill:'none',width:0}});
  s.text=text; s.text.style={fontFamily:font,fontSize:`${size}pt`,color,bold,wrap:true,verticalAlignment:'middle'}; return s;
}
function base(title, stage, signature, body, flow, source) {
  const s=ppt.slides.add(); s.background.fill=C.bg;
  shape(s,stage,64,34,340,24,12,C.accent,true);
  shape(s,title,64,72,1145,62,32,C.fg,true);
  shape(s,signature,72,168,1130,72,23,C.accent,true);
  shape(s,body,72,276,1110,250,20,C.fg,false);
  shape(s,flow,72,590,1110,58,15,C.muted,false);
  if(source) shape(s,source,72,672,1100,24,10,'#8293A8',false);
  return s;
}
function cover(title, sub, tagline) {
 const s=ppt.slides.add(); s.background.fill=C.bg;
 shape(s,tagline,86,124,580,34,15,C.accent,true);
 shape(s,title,86,220,1080,150,46,C.fg,true);
 shape(s,sub,91,418,1030,100,24,C.muted,false);
 shape(s,'Java · JDA · Discord Mafia Bot',91,590,760,36,14,C.accent,true);
}
cover('마피아 게임\n한 판의 흐름','명령어 실행부터 승패 판정까지\n핵심 메서드가 맡은 일을 따라갑니다','게임 흐름별 코드 해설');

// Orientation and narrative map
base('한 판은 이벤트와 상태 전환으로 진행됩니다','전체 흐름','Discord 이벤트 → ButtonManager → Game 상태 변경','사용자의 명령과 버튼 입력은 JDA 이벤트로 들어옵니다. ButtonManager가 입력을 분기하고, 실제 게임 규칙과 상태 변경은 Game 및 VoteManager에 맡깁니다. GameTimer는 시간이 끝났을 때 다음 단계를 호출합니다.','대기실 생성 → 참가 → 직업 배정 → 밤 행동 → 낮 투표 → 변론·찬반 → 승리 판정','기준: 프로젝트 실제 코드의 호출 흐름');
base('시작점은 봇 토큰으로 JDA를 실행합니다','01 · 봇 시작','Main.main(args) → DiscordManager.start(token)','Main.main은 DISCORD_BOT_TOKEN 환경 변수를 읽습니다. 값이 없으면 시작을 중단합니다. 값이 있으면 GameManager를 만들고 DiscordManager.start에 전달합니다. DiscordManager.start는 명령어·버튼·준비 완료 리스너를 JDA에 등록한 뒤 봇 연결을 시작합니다.','호출하는 곳: 프로그램 실행기\n다음: ReadyListener.onReady가 명령어 등록','Main.java · DiscordManager.java');
base('봇 준비가 끝나면 서버별 명령어를 등록합니다','02 · 명령어 준비','ReadyListener.onReady(ReadyEvent event)','onReady는 봇이 Discord 연결을 마쳤을 때 실행됩니다. event에서 봇이 들어가 있는 Guild 목록을 얻고, 각 서버에 게임생성 슬래시 명령을 등록하거나 갱신합니다. 이 준비가 끝나야 사용자가 Discord에서 명령을 선택할 수 있습니다.','반복 대상: event.getJDA().getGuilds()의 각 Guild\n다음: CommandManager.onSlashCommandInteraction','DiscordManager.java');
base('슬래시 명령은 대기실 생성을 요청합니다','03 · 대기실 생성','CommandManager.onSlashCommandInteraction(event)','메서드는 명령 이름이 게임생성인지 확인하고, 서버 안의 텍스트 채널인지와 봇의 권한을 확인합니다. 조건을 통과하면 GameManager.createGameIfNoLobby로 해당 서버에 진행 중인 게임이 있는지 확인합니다. 성공하면 대기실 임베드와 참가 버튼을 응답으로 보냅니다.','거절되는 입력: DM, 텍스트 채널 아님, 권한 없음, 기존 진행 게임 있음\n다음: 참가 버튼 클릭','CommandManager.java · GameManager.java');
base('GameManager는 게임 객체를 보관합니다','04 · 게임 등록','GameManager.createGameIfNoLobby(guildId, channelId)','서버에 아직 끝나지 않은 게임이 있는지 찾아 중복 대기실 생성을 막습니다. 만들 수 있으면 Game을 생성하고 게임 ID를 키로 저장합니다. 이후 버튼에 담긴 gameId를 getGame으로 찾아 같은 Game 객체의 상태를 이어서 다룹니다.','게임 저장소: Map<gameId, Game>\n다음: Game.getLobbyEmbed로 대기실 정보를 표시','GameManager.java');
base('대기실 메시지가 참가 버튼의 출발점입니다','05 · 버튼 이벤트','ButtonManager.onButtonInteraction(event)','버튼의 componentId 접두어를 읽어 참가·취소·밤 행동·투표 중 알맞은 처리 메서드로 보냅니다. 참가 버튼은 mafia:join:게임ID 형식이며, 메서드는 ID를 분리해 GameManager에서 게임을 찾고 서버와 채널이 일치하는지 확인합니다.','참가 흐름: joinButtonId → onButtonInteraction → join','ButtonManager.java · CommandManager.java');
base('join은 참가자를 Game에 추가하고 화면을 갱신합니다','06 · 참가 처리','ButtonManager.join(event, game) → Game.addPlayer(player)','join은 Discord 사용자 ID와 이름으로 Player를 생성합니다. Game.addPlayer는 대기 중인지, 정원 8명이 찼는지, 이미 참가한 사람인지 검사한 뒤 players에 넣습니다. 성공하면 개인 참가 안내와 취소 버튼을 보내고, updateLobby가 대기실의 인원수를 다시 표시합니다.','참가 성공 조건: WAITING · 정원 미달 · 중복 참가 아님\n8명이 되면 startCountdown으로 연결','ButtonManager.java · Game.java');
base('8명이 모이면 카운트다운을 시작합니다','07 · 게임 시작 준비','Game.beginCountdown() → ButtonManager.countdownTick(...)','beginCountdown은 WAITING 상태와 참가자 8명을 확인해 COUNTDOWN으로 바꾸고 카운트다운 버전을 돌려줍니다. countdownTick은 그 버전을 매번 확인하면서 남은 시간을 갱신합니다. 인원이 줄어 이전 예약 작업이 무효가 되면 버전 검사에서 멈춥니다.','상태: WAITING → COUNTDOWN → DAY\n타이머 예약: GameTimer.schedule(task, delay, unit)','Game.java · ButtonManager.java · GameTimer.java');
base('startAndAssignRoles가 무작위로 직업을 나눕니다','08 · 역할 배정','Game.startAndAssignRoles()','8명에게 마피아 2명, 경찰 1명, 의사 1명, 시민 4명을 배정합니다. 역할 목록을 섞은 뒤 참가자 순서와 대응시켜 각 Player에 저장합니다. 배정이 완료되면 게임 상태를 DAY로 바꾸고, ButtonManager는 각 사용자에게 역할 안내를 비공개로 전달합니다.','반환값: Map<Player, Role>\n다음: 역할 안내 후 startNight','Game.java · ButtonManager.sendRoleNotice');
base('startNight는 능력이 있는 생존자에게 선택지를 보냅니다','09 · 밤 시작','ButtonManager.startNight(event, game) → Game.beginNight()','beginNight은 DAY에서만 NIGHT로 전환하고 밤 대상과 경찰 사용 여부를 초기화합니다. startNight는 살아 있는 참가자 중 NightAction 역할을 찾아 능력에 맞는 대상 버튼을 만듭니다. 마피아는 동료를 제외하고, 경찰과 의사는 유효한 생존 대상을 선택합니다.','상태: DAY → NIGHT\n행동 선택은 개인 메시지의 버튼으로 전달','Game.java · ButtonManager.java · NightAction.java');
base('밤 버튼은 선택을 검증한 뒤 Game에 기록합니다','10 · 밤 행동','ButtonManager.handleNightAction(...) → Game.selectNightTarget(...)','handleNightAction은 버튼 ID에서 능력·게임·대상 ID를 해석합니다. 게임이 밤인지, 사용자가 살아 있는지 확인한 다음 Game.selectNightTarget에 검증을 맡깁니다. Game은 행동자의 직업, 생존 여부, 자기 자신을 고르는지, 이미 능력을 썼는지 등을 확인하고 마피아·의사의 대상을 저장합니다. 경찰은 Game.investigate로 조사 결과를 돌려받습니다.','대표 분기: MAFIA 대상 저장 · DOCTOR 치료 대상 저장 · POLICE 결과 조회','ButtonManager.java · Game.java');
base('finishNight는 마피아 공격과 의사 치료를 판정합니다','11 · 아침 전환','Game.finishNight(version) → ButtonManager.finishNight(...)','밤 버전이 현재 값과 맞는지 확인해 오래된 타이머가 중복 처리하지 못하게 합니다. 마피아 대상이 없거나 유효하지 않으면 조용한 밤으로 처리합니다. 의사 대상과 마피아 대상이 같으면 생존 메시지를 반환하고, 다르면 Player.kill로 사망 처리한 뒤 사망자를 기록합니다.','밤 결과 확인 → 사망자 채널 발언 제한 → 아침 결과 공지','Game.java · ButtonManager.java · ChannelSpeechPermissionManager.java');
base('낮에는 토론 시간이 끝난 뒤 투표가 열립니다','12 · 낮 토론과 투표','ButtonManager.startDayTimer(...) → startVote(...)','낮 시작 후 생존자 수에 따라 토론 시간을 정하고 GameTimer로 초 단위 갱신을 예약합니다. 시간이 끝나면 Game.beginVote가 VOTING으로 바꾸고, 살아 있는 참가자 버튼을 게시합니다. 버튼 클릭은 handleVote를 거쳐 Game.castVote와 VoteManager.castVote에 기록됩니다.','생존자만 투표 대상·투표자로 참여\n버튼 클릭: handleVote → castVote','ButtonManager.java · Game.java · VoteManager.java');
base('VoteManager는 표를 모아 최다 득표 후보를 정합니다','13 · 투표 결과','Game.finishVote(version) → VoteManager.finishVote()','VoteManager는 투표를 시작할 때 이전 표를 지우고, 유효한 생존자의 표만 저장합니다. 마감 시 대상별 득표수를 계산합니다. 최다 득표가 하나로 정해지면 후보 ID를 반환하고, 동률이면 후보를 정하지 않습니다. ButtonManager.finishVote는 결과를 공지하고 후보가 있을 때 변론 단계로 이어갑니다.','후보 없음: 그날 처형 없이 다음 단계\n후보 있음: startDefense','VoteManager.java · ButtonManager.java · Game.java');
base('변론 시간에는 후보자만 말하도록 권한을 제한합니다','14 · 최후 변론','Game.beginTrial(candidateId) → ChannelSpeechPermissionManager.restrictDefense(...)','Game.beginTrial은 후보가 생존자인지 확인하고 DEFENSE로 바꿉니다. 권한 관리자는 채널의 기존 발언 권한을 저장한 뒤 후보 외 참가자의 발언을 제한합니다. 변론 타이머가 끝나면 저장한 권한을 복구하고 찬반 투표를 시작합니다.','권한 저장 → 후보 발언 허용 → 변론 종료 후 원래 권한 복구','Game.java · ButtonManager.java · ChannelSpeechPermissionManager.java');
base('찬반 투표가 후보의 처형 여부를 결정합니다','15 · 최후 변론 투표','Game.beginTrialVote() → castTrialVote(...) → finishTrial(version)','찬반 버튼은 approve 또는 oppose 값을 담습니다. handleTrialVote는 서버·채널·투표 값을 확인한 뒤 Game.castTrialVote에 전달합니다. VoteManager.finishTrial은 생존자 표를 비교하고, 찬성이 더 많으면 후보를 처형합니다. 종료 뒤에는 후보의 발언 권한을 제한하고 하루 결과를 알립니다.','찬성 다수: 처형 · 그 외: 부결\n다음: continueAfterDay','ButtonManager.java · Game.java · VoteManager.java');
base('하루가 끝날 때마다 checkWinner로 승패를 확인합니다','16 · 승리 판정','Game.checkWinner() → ButtonManager.continueAfterDay(...)','생존 마피아 수가 0이면 시민팀이 승리합니다. 마피아 수가 시민 수 이상이면 마피아팀이 승리합니다. 승리 조건이 없으면 ButtonManager가 다음 밤을 시작하고, 게임이 끝났으면 결과와 직업을 공지한 뒤 게임 저장소에서 제거합니다.','반복: 밤 → 낮 → 투표 → 변론·찬반 → 승리 판정','Game.java · GameManager.java · ButtonManager.java');
base('게임을 움직이는 클래스는 역할이 나뉘어 있습니다','구조 정리','DiscordManager · CommandManager · ButtonManager · Game','DiscordManager는 JDA와 리스너를 연결합니다. CommandManager는 슬래시 명령으로 대기실을 만듭니다. ButtonManager는 버튼·타이머·메시지를 조정합니다. Game은 게임 상태와 규칙을 관리하고, VoteManager는 표 계산을 맡습니다. Player와 Role 및 하위 직업 클래스는 참가자와 직업 정보를 표현합니다.','외부 이벤트와 Discord 화면: bot 패키지\n규칙·상태·표 계산: game 패키지\n직업 능력: role · action 패키지','요약: 전체 코드 줄 해설 대신 게임 흐름에 필요한 핵심 메서드 중심');

const draftPath=path.join(stageDir,'game-flow-draft.pptx');
await (await PresentationFile.exportPptx(ppt)).save(draftPath);
const renderDir=path.join(stageDir,'renders'); await fs.mkdir(renderDir,{recursive:true});
for(let i=0;i<ppt.slides.items.length;i++){
  const png=await ppt.render({slide:i});
  await fs.writeFile(path.join(renderDir,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));
}
const { finalizePresentation }=await import(pathToFileURL(path.join(skillDir,'container_tools/artifact_tool_utils.mjs')).href);
const result=await finalizePresentation({
  explicitTotalSlideCount:19,
  requiredNativeTableOwnerSlides:[],requiredNativeChartOwnerSlides:[],
  workspaceDir,candidatePath:draftPath,finalPath,
  pythonExecutable:'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe',
  integrityValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-heading-fit'],
  verifyArtifactToolImport:true,
  receiptPath:path.join(stageDir,'validation.json')
});
nodeRepl.write(JSON.stringify({finalPath, result}));
