package dao;

import db.Database;
import model.Answer;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class AnswerDao {

    public static List<Answer> findByQuestionId(int questionId) {
        List<Answer> answers = new ArrayList<>();

        String sql = "SELECT id, answer_text FROM answers WHERE question_id = ?";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, questionId);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                answers.add(new Answer(
                        rs.getInt("id"),
                        rs.getString("answer_text")
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return answers;
    }

    public static void create(int questionId, String text, boolean isCorrect) {
        String sql = "INSERT INTO answers (question_id, answer_text, is_correct) VALUES (?, ?, ?)";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, questionId);
            stmt.setString(2, text);
            stmt.setBoolean(3, isCorrect);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public static void deleteByTestId(int testId) {
        String sql = """
        DELETE FROM answers
        WHERE question_id IN (
            SELECT id FROM questions WHERE test_id = ?
        )
    """;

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
    public static boolean isCorrect(int answerId) {
        String sql = "SELECT is_correct FROM answers WHERE id = ?";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, answerId);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return rs.getBoolean("is_correct");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return false;
    }

}
