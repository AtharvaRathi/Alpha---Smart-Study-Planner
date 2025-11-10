import type { IUser } from '../../models/User';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

// This file is only for type augmentation, no runtime code needed
export {};

