import { getUserById, getUserSubscriptions } from '../services/ztusers_service.js';

export const getUser = async (req, res) => {
    try {
        const user = await getUserById(req.params.id);
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(404).json({ success: false, message: error.message });
    }
};

export const getUserSubs = async (req, res) => {
    try {
        const subscriptions = await getUserSubscriptions(
            req.params.id, 
            req.user.userId, 
            req.user.type
        );
        res.json({ success: true, data: subscriptions });
    } catch (error) {
        res.status(403).json({ success: false, message: error.message });
    }
};