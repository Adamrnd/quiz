package dao;

import db.Database;

import java.sql.Connection;
import java.sql.PreparedStatement;

import dto.LeaderboardEntry;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class ResultDao {

    public static void create(
            int testId,
            String username,
            int score,
            int total,
            int timeSeconds
    ) {
        String sql = """
            INSERT INTO results (test_id, username, score, total, time_seconds)
            VALUES (?, ?, ?, ?, ?)
        """;

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, testId);
            stmt.setString(2, username);
            stmt.setInt(3, score);
            stmt.setInt(4, total);
            stmt.setInt(5, timeSeconds);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    public static List<LeaderboardEntry> getLeaderboard(int testId) {
        List<LeaderboardEntry> list = new ArrayList<>();

        String sql = """
        SELECT username, score, total, time_seconds
        FROM results
        WHERE test_id = ?
        ORDER BY score DESC, time_seconds ASC
        LIMIT 10
    """;

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, testId);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                list.add(new LeaderboardEntry(
                        rs.getString("username"),
                        rs.getInt("score"),
                        rs.getInt("total"),
                        rs.getInt("time_seconds")
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return list;
    }
    public static void deleteByTestId(int testId) {
        String sql = "DELETE FROM results WHERE test_id = ?";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, testId);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    public static List<String> findAllRaw() {
        List<String> list = new ArrayList<>();

        String sql = """
        SELECT id, test_id, username, score, total, time_seconds, created_at
        FROM results
        ORDER BY created_at DESC
    """;

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()
        ) {
            while (rs.next()) {
                list.add(
                        "id=" + rs.getInt("id") +
                                ", testId=" + rs.getInt("test_id") +
                                ", user=" + rs.getString("username") +
                                ", score=" + rs.getInt("score") + "/" + rs.getInt("total") +
                                ", time=" + rs.getInt("time_seconds")
                );
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return list;
    }
}
