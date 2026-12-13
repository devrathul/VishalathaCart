import { createSlice } from '@reduxjs/toolkit'

const userList = []

export const usersSlice = createSlice({
    name: 'users',
    initialState: {
        value: userList,
    },
    reducers: {
        setUsers: (state, action) => {
            state.value = [...state.value, action.payload]
        },
        removeUser: (state, action) => {
            const userID = action.payload
            state.value = state.value.filter(user => user.id !== userID)
        },
        updateUserStatus: (state, action) => {
            const { userID, userStatus } = action.payload
            const user = state.value.find((user) => user.id === userID)
            if (user) {
                user.status = userStatus
            }
        }
    },
})

export const { setUsers, removeUser, updateUserStatus } = usersSlice.actions

export default usersSlice.reducer