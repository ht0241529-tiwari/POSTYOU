import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/ApiResponse.js";
const generateAccessAndRefreshTokens=async(userId)=>
{
  try {
    const user=await User.findById(userId);
    const accessToken=user.generateAccessToken();
    const refreshToken=user.generateRefreshToken();
    user.refreshToken=refreshToken;
    await user.save({validateBeforeSave:false});
    return {accessToken,refreshToken}
  } catch (error) {
    throw new ApiError(500,"token generation failed");
  }
}

const refreshAccessToken=asyncHandler(async(req,res)=>{

  const incomingRefreshToken=req.cookies.refreshToken || req.body.refreshToken;

  if(!incomingRefreshToken){
    throw new ApiError(400,"refresh token is required");
  }

  try {
    const decodedToken=jwt.verify(
      incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET
    )
  
    const user=await User.findById(decodedToken?.userId);
    
    if(!user){
      throw new ApiError(404,"user not found");
    }
  
    if(user?.refreshToken !== incomingRefreshToken){
      throw new ApiError(401,"invalid refresh token");
    }
  
    const options={
      httpOnly:true,
      secure:true
    }
  
    const { accessToken, newRefreshToken } = await generateAccessAndRefreshTokens(user._id);
  
    return res
    .status(200)
    .cookie("refreshToken",newRefreshToken,options)
    .cookie("accessToken",accessToken,options)
    .json(
      new ApiResponse(
        200,
        {
          accessToken,refreshToken:newRefreshToken
        },
        "access token refreshed successfully"
      )
  
    )
  } catch (error) {
    throw new ApiError(401,"invalid refresh token");
  }


})