package dto;

public class LeaderboardEntry {
    public String username;
    public int score;
    public int total;
    public int timeSeconds;

    public LeaderboardEntry(String username, int score, int total, int timeSeconds) {
        this.username = username;
        this.score = score;
        this.total = total;
        this.timeSeconds = timeSeconds;
    }
}
