import { Router } from 'express';
import type { RequestHandler } from 'express';
import type { OrderRepository } from '../repositories/order.repository.js';
import { pgOrderRepository } from '../repositories/order.repository.js';
import type { UserRepository } from '../repositories/user.repository.js';
import { pgUserRepository } from '../repositories/user.repository.js';

export interface MeRouterOptions {
  requireAuth: RequestHandler;
  attachUser: RequestHandler;
  userRepository?: UserRepository;
  orderRepository?: OrderRepository;
}

export function createMeRouter(options: MeRouterOptions): Router {
  const router = Router();
  const userRepo = options.userRepository ?? pgUserRepository;
  const orderRepo = options.orderRepository ?? pgOrderRepository;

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

  router.get('/my/orders', options.requireAuth, options.attachUser, async (req, res, next) => {
    try {
      const user = req.appUser;
      if (!user) {
        res.status(401).json({ success: false, message: 'Authentication required.' });
        return;
      }
      const orders = await orderRepo.listOrdersByUserId(user.id);
      res.json({
        success: true,
        data: { orders },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/my/orders/:id/confirm',
    options.requireAuth,
    options.attachUser,
    async (req, res, next) => {
      try {
        const user = req.appUser;
        if (!user) {
          res.status(401).json({ success: false, message: 'Authentication required.' });
          return;
        }
        const orderId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const updated = await orderRepo.confirmOrderByCustomer(orderId ?? '', user.id);
        if (!updated) {
          res.status(404).json({
            success: false,
            message: 'Quote not found or already confirmed.',
          });
          return;
        }
        res.json({
          success: true,
          message: 'Order confirmed! Our print desk will begin processing shortly.',
          data: { order: updated },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
