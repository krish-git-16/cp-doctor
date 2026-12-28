
const db = require("../config/db");
const { getRecommendations } = require("./recommendationService");

const query = (sql, params) =>
    new Promise((resolve, reject) => {
        db.query(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });

const getUserContext = async (userId) => {
    const users = await query(
        `SELECT username, codeforces_handle, cf_rank,
        cf_max_rank, contribution, organization
        FROM users WHERE id = ?`,
        [userId]
    );

    if (users.length === 0) {
        throw new Error("User not found");
    }

    const contests = await query(
        "SELECT * FROM contests WHERE user_id = ? ORDER BY contest_date ASC",
        [userId]
    );

    const submissions = await query(
        "SELECT problem_name, verdict FROM submissions WHERE user_id = ?",
        [userId]
    );

    const solvedProblems = new Set(
        submissions
            .filter((submission) => submission.verdict === "OK")
            .map((submission) => submission.problem_name)
    ).size;

    const currentRating = contests.length
        ? contests[contests.length - 1].new_rating
        : 0;

    const maxRating = contests.length
        ? Math.max(...contests.map((contest) => contest.new_rating))
        : 0;

    const recommendationData = await getRecommendations(userId);

    return {
        profile: users[0],
        statistics: {
            currentRating,
            maxRating,
            solvedProblems,
            contestCount: contests.length
        },
        cpScore: recommendationData.cpScore,
        weakTopics: recommendationData.weakTopics,
        recommendations: recommendationData.recommendations
    };
};

module.exports = { getUserContext };
