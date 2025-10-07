import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  private readonly logger = new Logger(AuthService.name);

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, name, password } = registerDto;
    const normalizedEmail = email.trim().toLowerCase();

    this.logger.log(`Register attempt for email=${normalizedEmail}`);

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email: normalizedEmail });

    if (existingUser) {
      this.logger.warn(`Register failed: email already exists email=${normalizedEmail}`);
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new this.userModel({
      email: normalizedEmail,
      name,
      password: hashedPassword,
    });

    const savedUser = await user.save();

    this.logger.log(`Register success userId=${savedUser._id.toString()} email=${savedUser.email}`);

    // Generate JWT token using jsonwebtoken
    const payload = { email: savedUser.email, sub: savedUser._id.toString() };
    const access_token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return {
      access_token,
      user: {
        id: savedUser._id.toString(),
        email: savedUser.email,
        name: savedUser.name,
      },
    };
  }

  async login(user: any): Promise<AuthResponseDto> {
    // user has already been validated by LocalStrategy.validate and has no password field
    this.logger.log(`Login success for userId=${user._id?.toString?.()} email=${user.email}`);
    const payload = { email: user.email, sub: user._id.toString() };
    const access_token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return {
      access_token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const normalizedEmail = (email || '').trim().toLowerCase();
    this.logger.log(`Validate user start email=${normalizedEmail}`);
    const user = await this.userModel.findOne({ email: normalizedEmail });
    if (!user || !user.password || !password) {
      this.logger.warn(`Validate user failed: missing user or password email=${normalizedEmail}`);
      return null;
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (isPasswordValid) {
      this.logger.log(`Validate user success email=${normalizedEmail}`);
      const { password: _, ...result } = user.toObject();
      return result;
    }
    this.logger.warn(`Validate user failed: invalid password email=${normalizedEmail}`);
    return null;
  }

  async validateUserById(id: string): Promise<any> {
    const user = await this.userModel.findById(id);
    if (user) {
      const { password: _, ...result } = user.toObject();
      // Normalize to always include a string `id` alongside Mongo's `_id`
      return { id: user._id.toString(), ...result };
    }
    return null;
  }
}
