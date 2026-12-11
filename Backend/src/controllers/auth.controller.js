export const createAuthController = (authService) => ({
  register: async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  },

  login: async (req, res) => {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  },
});
