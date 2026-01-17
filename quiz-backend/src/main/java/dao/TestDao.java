package dao;

import db.Database;
import model.Test;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class TestDao {

    public static List<Test> findAll() {
        List<Test> tests = new ArrayList<>();

        String sql = "SELECT id, title FROM tests ORDER BY id";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()
        ) {
            while (rs.next()) {
                tests.add(new Test(
                        rs.getInt("id"),
                        rs.getString("title"),
                        null   // questions не нужны для списка
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return tests;
    }

    // =========================
    // Получить title теста по id
    // =========================
    public static String findTitleById(int testId) {
        String sql = "SELECT title FROM tests WHERE id = ?";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, testId);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return rs.getString("title");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return null;
    }

    public static int create(String title) {
        String sql = "INSERT INTO tests (title) VALUES (?) RETURNING id";

        try (
                Connection conn = Database.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setString(1, title);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return rs.getInt("id");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return -1;
    }
    public static void delete(int testId) {
        String sql = "DELETE FROM tests WHERE id = ?";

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

}
