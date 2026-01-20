import { jwtDecode } from 'jwt-decode';
import { useDispatch } from 'react-redux';
import { setUserDetails } from '../store/UserSlice';

export const decodeToken = (token, dispatch) => {
        const decodedToken = jwtDecode(token);
        console.log("decodedToken: ", decodedToken);
        const userId = decodedToken.user_id;
        const username = decodedToken.user_name;
        const roleId = decodedToken.role_id;
        dispatch(setUserDetails({ userId, username, roleId }));
        return true;
    } 
