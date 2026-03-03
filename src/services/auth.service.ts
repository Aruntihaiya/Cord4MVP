import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { signToken } from '@/lib/jwt';

export async function loginUser(email: string, password: string) {
    await dbConnect();

    const user = await User.findOne({ email });
    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return null;

    const token = signToken({
        userId: user._id,
        email: user.email,
        role: user.role,
    });

    return {
        token,
        user: { id: user._id, email: user.email, role: user.role }
    };
}
