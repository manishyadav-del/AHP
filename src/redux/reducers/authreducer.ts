// import { SET_AUTH, EDIT_USER, LOGOUT } from "../actions/action";

// // Define the shape of your Auth state
// export interface AuthState {
//   isAuthenticated: boolean;
//   userId: string | number | null;
//   name: string;
//   username: string;
//   role: string;
//   profile: string;
//   profession: string;
//   email: string;
//   bio: string;
//   error: string;
//   user: any[]; // can type better if you know user shape
// }

// const initialState: AuthState = {
//   isAuthenticated: false,
//   userId: null,
//   name: '',
//   username: '',
//   role: '',
//   profile: '',
//   profession: '',
//   email: '',
//   bio: '',
//   error: '',
//   user: [],
// };

// // Define a generic action type
// interface Action {
//   type: string;
//   payload?: any;
// }

// const authReducer = (state: AuthState = initialState, action: Action): AuthState => {
//   switch (action.type) {
//     case EDIT_USER:
//       return {
//         ...state,
//         user: action.payload,
//       };

//     case SET_AUTH:
//       return {
//         ...state,
//         isAuthenticated: action.payload.isAuthenticated,
//         userId: action.payload.userId,
//         name: action.payload.name,
//         profile: action.payload.profile,
//         username: action.payload.username,
//         profession: action.payload.profession,
//         email: action.payload.email,
//         bio: action.payload.bio,
//       };

//     case LOGOUT:
//       return initialState;

//     default:
//       return state;
//   }
// };

// export default authReducer;
