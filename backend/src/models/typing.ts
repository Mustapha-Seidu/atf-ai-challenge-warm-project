
export type userSchemaType = {
    email: string,
    password: string,
    name?: string
}


export interface IUser {
    signup: (data: {password: string, email: string, name?: string}) => void,
    login: (data: {password: string, email: string}) => any // for now
}