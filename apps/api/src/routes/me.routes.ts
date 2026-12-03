import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { UserRepository } from '../repositories/user.repository.js';
import { pgUserRepository } from '../repositories/user.repository.js';

export interface MeRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  userRepository?: UserRepository;
}

export function createMeRouter(options: MeRouterOptions): Router {
  const router = Router();
  const userRepo = options.userRepository ?? pgUserRepository;

  router.get('/me', options.requireAuth, options.attachUser, (req, res) => {
    res.json({
      success: true,
      data: {
        user: req.appUser,
      },
    });
  });

  router.get('/my/enquiries', options.requireAuth, options.attachUser, async (req, res, next) => {
    try {
      const user = req.appUser;
      if (!user) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }
      const enquiries = await userRepo.listEnquiriesByUserId(user.id);
      res.json({
        success: true,
        data: {
          enquiries,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
