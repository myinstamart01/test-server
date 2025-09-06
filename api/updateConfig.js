export default async function updateConfig(req, res) {
    if (req.method === 'POST') {
        try {
            const data = req.body;
            console.log(data);
            res.status(200).json({ message: 'Config updated successfully' });
        } catch (error) {
            console.error('Error reading request body:', error);
            res.status(500).json({ message: 'Internal Server Error' });
        }
    } else {
        res.setHeader('Allow', ['POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}