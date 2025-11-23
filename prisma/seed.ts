import { PrismaClient } from '../generated/prisma/client'
const prisma = new PrismaClient()
async function main() {
    const adminUser = await prisma.user.create({
        data: {
            email: 'quorum@quorum.it',
            name: 'quorum',
            password: 'secret123',
            roles: {
                create: {
                    role: {
                        create: {
                            name: "admin",
                            permissions: {
                                create: [
                                    {
                                        permission: {
                                            create: {
                                                name: "read"
                                            }
                                        }
                                    },
                                    {
                                        permission: {
                                            create: {
                                                name: "write"
                                            }
                                        }
                                    },
                                    {
                                        permission: {
                                            create: {
                                                name: "delete"
                                            }
                                        }
                                    },
                                ]
                            }
                        }
                    }
                }
            }
        },
    })
}
main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })