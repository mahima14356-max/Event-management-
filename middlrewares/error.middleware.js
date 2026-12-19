export const errorMiddleware = async (error, req, res) =>{

  return res.status(500).json({
    success : false,
    message : error?.message || "Something went wrong"
  });
}