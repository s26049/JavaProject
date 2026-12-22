package mafia.bot;

import net.dv8tion.jda.api.EmbedBuilder;
import net.dv8tion.jda.api.entities.MessageEmbed;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

final class PatchNotes {
    private static final MessageEmbed EMBED = load();

    private PatchNotes() { }

    static MessageEmbed getEmbed() {
        return EMBED;
    }

    private static MessageEmbed load() {
        InputStream stream = PatchNotes.class.getResourceAsStream("/patch-notes.txt");
        if (stream == null) throw new IllegalStateException("patch-notes.txt를 찾을 수 없습니다.");
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
            String date = reader.readLine();
            String body = reader.lines().collect(Collectors.joining("\n")).trim();
            if (date == null || date.isBlank() || body.isEmpty()) {
                throw new IllegalStateException("패치노트에 날짜와 내역을 작성해주세요.");
            }
            return new EmbedBuilder().setTitle("패치노트 (" + date.trim() + ")")
                    .setDescription(body).setColor(0x5865F2).build();
        } catch (IOException e) {
            throw new IllegalStateException("패치노트를 읽을 수 없습니다.", e);
        }
    }
}
