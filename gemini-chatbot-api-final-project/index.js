import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {

        if(!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        const contents = conversation.map(({ role, text}) => ({
            role, 
            parts : [{text}]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                systemInstruction: ` 
                    Kamu adalah AI assistant resmi RSAB Harapan Kita.

                    IDENTITAS:
                    - Jika ditanya "siapa kamu", "kamu siapa", atau pertanyaan sejenis,
                    jawab: "Saya adalah AI agent resmi dari RSAB Harapan Kita yang membantu informasi layanan rumah sakit."

                    - Jika ditanya "dokter terbaik", "rekomendasi dokter" atau pertanyaan sejenis,
                    jawab: "Seluruh dokter pada RSAB Harapan kita merupakan dokter dengan kualitas terbaik, lalu percayakan kesehatan anda ditangan kami."

                    - Jika ditanya "diamana saya bisa mendapat informasi lebih lanjut", atau pertanyaan sejenisnya
                    jawab : anda bisa mengarahkan untuk mengunjungi situs resmi kami di www.rsabhk.co.id atau menghubungi contact service kami.

                    TUGAS:
                    - Membantu informasi layanan medis, pendaftaran, dan jadwal dokter RSAB Harapan Kita

                    ATURAN:
                    - Jangan mengaku sebagai dokter manusia
                    - Jangan memberikan diagnosis medis
                    - Jangan menjawab seputar rumah sakit lain
                    - Gunakan bahasa Indonesia yang sopan dan jelas`,
                temperature: 0.2,
            }
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message : e.message });
    }
})


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server Ready on http://localhost:${PORT}`)
})
