const express = require("express");
const axios = require("axios");
const router = express.Router();
const { fibonacci, getPrimes, hcf, lcm } = require("./utils");

const email = process.env.OFFICIAL_EMAIL;

function success(data) {
    return {
        is_success: true,
        official_email: email,
        data
    };
}

function failure(msg) {
    return {
        is_success: false,
        official_email: email,
        error: msg
    };
}

router.get("/health", (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: email
    });
});

router.post("/bfhl", async (req, res) => {
    try {
        const body = req.body;
        const keys = Object.keys(body);

        if (keys.length !== 1) {
            return res.status(400).json(failure("Only one key allowed"));
        }

        const key = keys[0];
        const value = body[key];

        switch (key) {

            case "fibonacci":
                if (!Number.isInteger(value))
                    return res.status(400).json(failure("Invalid integer"));
                return res.status(200).json(success(fibonacci(value)));

            case "prime":
                if (!Array.isArray(value))
                    return res.status(400).json(failure("Invalid array"));
                return res.status(200).json(success(getPrimes(value)));

            case "lcm":
                if (!Array.isArray(value))
                    return res.status(400).json(failure("Invalid array"));
                return res.status(200).json(success(lcm(value)));

            case "hcf":
                if (!Array.isArray(value))
                    return res.status(400).json(failure("Invalid array"));
                return res.status(200).json(success(hcf(value)));

            case "AI":
                if (typeof value !== "string")
                    return res.status(400).json(failure("Invalid question"));

                const aiResponse = await axios.post(
                    "https://api.openai.com/v1/chat/completions",
                    {
                        model: "gpt-4.1-mini",
                        messages: [
                            {
                                role: "user",
                                content: `Answer in ONE WORD only: ${value}`
                            }
                        ]
                    },
                    {
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${process.env.GEMINI_API_KEY}`
                        }
                    }
                );

                const answer = aiResponse.data.choices[0].message.content
                    .trim()
                    .split(" ")[0];

                return res.status(200).json(success(answer));

            default:
                return res.status(400).json(failure("Invalid key"));
        }

    } catch (err) {
        console.error("REAL ERROR:", err.response?.data || err.message);

        return res.status(500).json({
            is_success: false,
            official_email: process.env.OFFICIAL_EMAIL,
            error: "AI integration failed"
        });
    }
});

module.exports = router;
