// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const models = [
        'smsLog',
        'auditLog',
        'weatherAlert',
        'notification',
        'alert',
        'message',
        'chatParticipant',
        'chat',
        'comment',
        'incidentUpdate',
        'resourceAssignment',
        'incidentAssignment',
        'resource',
        'incident',
        'passwordResetToken',
        'emailVerificationToken',
        'session',
        'account',
        'user',
        'agency'
    ]

    for (const model of models) {
        try {
            await (prisma as any)[model].deleteMany()
        } catch (error) {
            // Model might not exist yet
        }
    }

    // Create Agencies
    const agencies = await Promise.all([
        prisma.agency.create({
            data: {
                name: 'National Disaster Management Agency (NDMA)',
                type: 'GOVERNMENT',
                contactInfo: '+232-76-123456 | ndma@government.gov.sl',
                address: 'Tower Hill, Freetown, Sierra Leone',
                region: 'Western',
                logo: '/logos/ndma-logo.png'
            }
        }),
        prisma.agency.create({
            data: {
                name: 'Sierra Leone Red Cross Society',
                type: 'NGO',
                contactInfo: '+232-76-234567 | info@redcross.sl',
                address: 'Pademba Road, Freetown',
                region: 'Western',
                logo: '/logos/redcross-logo.png'
            }
        }),
        prisma.agency.create({
            data: {
                name: 'Sierra Leone Fire Force',
                type: 'GOVERNMENT',
                contactInfo: '+232-76-345678 | fire@government.gov.sl',
                address: 'Central Fire Station, Freetown',
                region: 'Western',
                logo: '/logos/fireforce-logo.png'
            }
        }),
        prisma.agency.create({
            data: {
                name: 'Ministry of Health and Sanitation',
                type: 'GOVERNMENT',
                contactInfo: '+232-76-456789 | health@government.gov.sl',
                address: 'Youyi Building, Freetown',
                region: 'Western',
                logo: '/logos/health-logo.png'
            }
        }),
        prisma.agency.create({
            data: {
                name: 'Community Emergency Response Team - Western',
                type: 'VOLUNTEER',
                contactInfo: '+232-76-567890 | cert@community.sl',
                address: 'Various locations in Western Area',
                region: 'Western',
                logo: '/logos/cert-logo.png'
            }
        }),
        prisma.agency.create({
            data: {
                name: 'General Public',
                type: 'VOLUNTEER',
                contactInfo: 'N/A',
                address: 'Various locations across Sierra Leone',
                region: 'Nationwide',
                logo: '/logos/public-logo.png'
            }
        })
    ])

    // Create Users
    const adminPassword = await bcrypt.hash('admin123', 12)
    const coordinatorPassword = await bcrypt.hash('coordinator123', 12)
    const responderPassword = await bcrypt.hash('responder123', 12)
    const viewerPassword = await bcrypt.hash('viewer123', 12)
    const userPassword = await bcrypt.hash('user123', 12)

    const users = await Promise.all([
        prisma.user.create({
            data: {
                email: 'superadmin@ndma.gov.sl',
                password: adminPassword,
                name: 'Dr. Ibrahim B. Kamara',
                role: 'SUPER_ADMIN',
                agencyId: agencies[0].id,
                phone: '+232-76-111111',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'admin@ndma.gov.sl',
                password: adminPassword,
                name: 'Fatmata A. Sesay',
                role: 'ADMIN',
                agencyId: agencies[0].id,
                phone: '+232-76-222222',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'coordinator@ndma.gov.sl',
                password: coordinatorPassword,
                name: 'Mohamed S. Koroma',
                role: 'COORDINATOR',
                agencyId: agencies[0].id,
                phone: '+232-76-333333',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'health.coordinator@health.gov.sl',
                password: coordinatorPassword,
                name: 'Dr. Aminata Conteh',
                role: 'COORDINATOR',
                agencyId: agencies[3].id,
                phone: '+232-76-444444',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'responder1@redcross.sl',
                password: responderPassword,
                name: 'John B. Jalloh',
                role: 'RESPONDER',
                agencyId: agencies[1].id,
                phone: '+232-76-555555',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'responder2@fireforce.sl',
                password: responderPassword,
                name: 'Samuel P. Bangura',
                role: 'RESPONDER',
                agencyId: agencies[2].id,
                phone: '+232-76-666666',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'responder3@health.gov.sl',
                password: responderPassword,
                name: 'Nurse Mariama Turay',
                role: 'RESPONDER',
                agencyId: agencies[3].id,
                phone: '+232-76-777777',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'community.responder@cert.sl',
                password: responderPassword,
                name: 'Ibrahim S. Kamara',
                role: 'RESPONDER',
                agencyId: agencies[4].id,
                phone: '+232-76-888888',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'viewer@ndma.gov.sl',
                password: viewerPassword,
                name: 'Anna M. Williams',
                role: 'VIEWER',
                agencyId: agencies[0].id,
                phone: '+232-76-999999',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'citizen@gmail.com',
                password: userPassword,
                name: 'Mohamed Conteh',
                role: 'USER',
                agencyId: agencies[5].id,
                phone: '+232-30-123456',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'community.member@hotmail.com',
                password: userPassword,
                name: 'Fatmata Bangura',
                role: 'USER',
                agencyId: agencies[5].id,
                phone: '+232-77-654321',
                emailVerified: true,
                phoneVerified: true,
                isActive: true
            }
        }),
        prisma.user.create({
            data: {
                email: 'local.business@yahoo.com',
                password: userPassword,
                name: 'Alhaji Kamara',
                role: 'USER',
                agencyId: agencies[5].id,
                phone: '+232-88-112233',
                emailVerified: false,
                phoneVerified: false,
                isActive: true
            }
        })
    ])

    // Create Resources
    const resources = await Promise.all([
        prisma.resource.create({
            data: {
                name: 'Ambulance Unit 1 - Emergency Response',
                type: 'AMBULANCE',
                location: {
                    lat: 8.4844,
                    lng: -13.2299,
                    address: 'Connaught Hospital, Freetown',
                    region: 'Western'
                },
                status: 'AVAILABLE',
                capacity: 4,
                currentUsage: 0,
                description: 'Fully equipped emergency medical response ambulance',
                specifications: {
                    equipment: ['Defibrillator', 'Oxygen', 'Stretcher', 'First Aid Kit'],
                    fuelLevel: 85,
                    maintenanceDue: '2025-03-15'
                },
                agencyId: agencies[3].id
            }
        }),
        prisma.resource.create({
            data: {
                name: 'Ambulance Unit 2 - Mobile Clinic',
                type: 'AMBULANCE',
                location: {
                    lat: 8.4764,
                    lng: -13.2685,
                    address: 'Rokupa Government Hospital, Freetown',
                    region: 'Western'
                },
                status: 'AVAILABLE',
                capacity: 6,
                currentUsage: 0,
                description: 'Mobile medical unit for field operations',
                specifications: {
                    equipment: ['Mobile Clinic', 'Medical Supplies', 'Water', 'Generator'],
                    fuelLevel: 90,
                    maintenanceDue: '2025-04-01'
                },
                agencyId: agencies[1].id
            }
        }),
        prisma.resource.create({
            data: {
                name: 'Fire Truck A - Primary Response',
                type: 'FIRE_TRUCK',
                location: {
                    lat: 8.4844,
                    lng: -13.2299,
                    address: 'Central Fire Station, Freetown',
                    region: 'Western'
                },
                status: 'AVAILABLE',
                capacity: 6,
                currentUsage: 0,
                description: 'Primary fire response vehicle with water tank',
                specifications: {
                    waterCapacity: '2000L',
                    equipment: ['Hoses', 'Ladders', 'Breathing Apparatus'],
                    fuelLevel: 80,
                    maintenanceDue: '2025-02-20'
                },
                agencyId: agencies[2].id
            }
        }),
        prisma.resource.create({
            data: {
                name: 'Rescue Boat 1 - Flood Operations',
                type: 'BOAT',
                location: {
                    lat: 8.4844,
                    lng: -13.2299,
                    address: 'Freetown Waterfront',
                    region: 'Western'
                },
                status: 'AVAILABLE',
                capacity: 8,
                currentUsage: 0,
                description: 'Water rescue boat for flood and water emergency operations',
                specifications: {
                    type: 'Inflatable Rescue Boat',
                    engine: '25HP Outboard',
                    safetyEquipment: ['Life Jackets', 'Throw Ropes', 'First Aid'],
                    fuelLevel: 100
                },
                agencyId: agencies[0].id
            }
        })
    ])

    // Create Incidents
    const currentDate = new Date()

    const incidents = await Promise.all([
        prisma.incident.create({
            data: {
                type: 'FLOOD',
                title: 'Flash Flood in Kroo Bay Community',
                description: 'Heavy rainfall causing severe flash floods in Kroo Bay. Multiple houses submerged, residents trapped in homes. Urgent evacuation and rescue needed.',
                location: {
                    lat: 8.4865,
                    lng: -13.2365,
                    address: 'Kroo Bay Community, Freetown',
                    region: 'Western'
                },
                severity: 'HIGH',
                status: 'ACTIVE',
                affectedAreas: ['Kroo Bay', 'George Street', 'Water Street'],
                casualties: {
                    injured: 12,
                    deceased: 2,
                    missing: 5,
                    displaced: 150
                },
                reporterId: users[9].id,
                agencyId: agencies[0].id,
                createdAt: new Date(currentDate.getTime() - 2 * 60 * 60 * 1000)
            }
        }),
        prisma.incident.create({
            data: {
                type: 'LANDSLIDE',
                title: 'Landslide in Mountain Rural District',
                description: 'Major landslide following heavy rains in mountain area. Multiple houses buried, road completely blocked. Search and rescue operations ongoing.',
                location: {
                    lat: 8.3456,
                    lng: -13.0678,
                    address: 'Mountain Rural District, Western Area Rural',
                    region: 'Western'
                },
                severity: 'CRITICAL',
                status: 'ACTIVE',
                affectedAreas: ['Mountain Village', 'Hilltop Community'],
                casualties: {
                    injured: 8,
                    deceased: 3,
                    missing: 15,
                    displaced: 80
                },
                reporterId: users[10].id,
                agencyId: agencies[0].id,
                createdAt: new Date(currentDate.getTime() - 1 * 60 * 60 * 1000)
            }
        }),
        prisma.incident.create({
            data: {
                type: 'FIRE',
                title: 'Market Fire at Susan Bay Trading Center',
                description: 'Major fire outbreak at Susan Bay market. Multiple stalls and goods destroyed. Fire spreading to adjacent buildings.',
                location: {
                    lat: 8.4901,
                    lng: -13.2402,
                    address: 'Susan Bay Market, Freetown',
                    region: 'Western'
                },
                severity: 'HIGH',
                status: 'CONTAINED',
                affectedAreas: ['Susan Bay Market', 'Adjacent Residential Area'],
                casualties: {
                    injured: 3,
                    deceased: 0,
                    missing: 0,
                    displaced: 45
                },
                reporterId: users[5].id,
                agencyId: agencies[2].id,
                createdAt: new Date(currentDate.getTime() - 4 * 60 * 60 * 1000)
            }
        })
    ])

    // Create Incident Assignments
    await prisma.incidentAssignment.createMany({
        data: [
            {
                incidentId: incidents[0].id,
                userId: users[2].id,
                role: 'COORDINATOR'
            },
            {
                incidentId: incidents[0].id,
                userId: users[4].id,
                role: 'SEARCH_RESCUE'
            },
            {
                incidentId: incidents[0].id,
                userId: users[6].id,
                role: 'MEDICAL'
            },
            {
                incidentId: incidents[1].id,
                userId: users[2].id,
                role: 'COORDINATOR'
            },
            {
                incidentId: incidents[1].id,
                userId: users[7].id,
                role: 'SEARCH_RESCUE'
            }
        ]
    })

    // Create Resource Assignments
    await prisma.resourceAssignment.createMany({
        data: [
            {
                resourceId: resources[3].id,
                incidentId: incidents[0].id,
                quantity: 1,
                notes: 'For water rescue operations in flooded areas'
            },
            {
                resourceId: resources[0].id,
                incidentId: incidents[0].id,
                quantity: 1,
                notes: 'Medical evacuation and emergency response'
            },
            {
                resourceId: resources[1].id,
                incidentId: incidents[1].id,
                quantity: 1,
                notes: 'Medical support and evacuation'
            },
            {
                resourceId: resources[2].id,
                incidentId: incidents[2].id,
                quantity: 1,
                notes: 'Fire suppression operations',
                releasedAt: new Date()
            }
        ]
    })

    // Create Incident Updates
    await prisma.incidentUpdate.createMany({
        data: [
            {
                incidentId: incidents[0].id,
                userId: users[2].id,
                title: 'Initial Assessment Complete',
                description: 'Initial assessment shows approximately 150 people affected. Water levels rising. Rescue operations initiated.',
                status: 'ACTIVE',
                mediaUrls: ['/updates/flood-assessment-1.jpg'],
                location: {
                    lat: 8.4865,
                    lng: -13.2365,
                    address: 'Kroo Bay Community, Freetown',
                    region: 'Western'
                }
            },
            {
                incidentId: incidents[1].id,
                userId: users[7].id,
                title: 'Search and Rescue Ongoing',
                description: 'Heavy machinery deployed to clear debris. 8 injured persons evacuated to hospital.',
                status: 'ACTIVE',
                mediaUrls: ['/updates/landslide-rescue-1.jpg'],
                location: {
                    lat: 8.3456,
                    lng: -13.0678,
                    address: 'Mountain Rural District',
                    region: 'Western'
                }
            }
        ]
    })

    // Create Comments
    await prisma.comment.createMany({
        data: [
            {
                incidentId: incidents[0].id,
                userId: users[4].id,
                text: 'We need additional boats for evacuation. Water levels continue to rise.'
            },
            {
                incidentId: incidents[0].id,
                userId: users[6].id,
                text: 'Medical supplies running low. Requesting additional first aid kits and medications.'
            },
            {
                incidentId: incidents[1].id,
                userId: users[7].id,
                text: 'Heavy equipment has arrived on site. Rescue operations accelerating.'
            }
        ]
    })

    // Create Alerts
    await prisma.alert.createMany({
        data: [
            {
                type: 'WEATHER_WARNING',
                priority: 'HIGH',
                title: 'Heavy Rainfall Warning',
                message: 'MET Office forecasts continued heavy rainfall in Western Area for next 24 hours. All response teams remain on high alert.',
                senderId: users[0].id,
                emailSent: true,
                smsSent: true,
                inAppSent: true
            },
            {
                type: 'RESOURCE_REQUEST',
                priority: 'URGENT',
                title: 'Medical Supplies Request',
                message: 'URGENT: Additional medical supplies needed at Kroo Bay flood site. First aid kits, antibiotics, and pain relief medications.',
                senderId: users[6].id,
                incidentId: incidents[0].id,
                emailSent: false,
                smsSent: true,
                inAppSent: true
            }
        ]
    })

    // Create Notifications
    const firstAlert = await prisma.alert.findFirst()

    await prisma.notification.createMany({
        data: [
            {
                userId: users[2].id,
                alertId: firstAlert?.id,
                type: 'ALERT',
                title: 'Weather Warning Issued',
                message: 'Heavy rainfall warning for Western Area',
                isRead: false,
                actionUrl: '/alerts'
            },
            {
                userId: users[4].id,
                type: 'RESOURCE_ASSIGNED',
                title: 'Resource Request Update',
                message: 'Your medical supplies request has been received',
                isRead: true,
                actionUrl: `/incidents/${incidents[0].id}`
            }
        ]
    })

    // Create Chats and Messages
    const chat = await prisma.chat.create({
        data: {
            title: 'Kroo Bay Flood Response',
            type: 'INCIDENT',
            incidentId: incidents[0].id
        }
    })

    await prisma.chatParticipant.createMany({
        data: [
            { chatId: chat.id, userId: users[2].id, role: 'ADMIN' },
            { chatId: chat.id, userId: users[4].id, role: 'MEMBER' },
            { chatId: chat.id, userId: users[6].id, role: 'MEMBER' }
        ]
    })

    await prisma.message.createMany({
        data: [
            {
                chatId: chat.id,
                senderId: users[2].id,
                content: 'Team, please provide status update on evacuation progress.',
                messageType: 'TEXT'
            },
            {
                chatId: chat.id,
                senderId: users[4].id,
                content: 'We have evacuated 45 people so far. Need more boats.',
                messageType: 'TEXT'
            }
        ]
    })

    // Create Audit Logs
    await prisma.auditLog.createMany({
        data: [
            {
                action: 'INCIDENT_REPORTED',
                resourceType: 'incident',
                resourceId: incidents[0].id,
                userId: users[9].id,
                userIp: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                details: {
                    incidentType: 'FLOOD',
                    location: 'Kroo Bay Community',
                    severity: 'HIGH'
                }
            },
            {
                action: 'USER_REGISTERED',
                resourceType: 'user',
                resourceId: users[9].id,
                userId: users[9].id,
                userIp: '192.168.1.100',
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                details: {
                    role: 'USER',
                    agency: 'General Public'
                }
            }
        ]
    })

    // Create SMS Logs
    await prisma.sMSLog.createMany({
        data: [
            {
                userId: users[9].id,
                phoneNumber: '+232-30-123456',
                message: 'Thank you for reporting the flood incident in Kroo Bay. Our team has been dispatched.',
                messageType: 'NOTIFICATION',
                status: 'DELIVERED',
                provider: 'Africas Talking',
                providerId: 'ATXID_123456789',
                cost: 2.5,
                sentAt: new Date(currentDate.getTime() - 115 * 60 * 1000),
                deliveredAt: new Date(currentDate.getTime() - 110 * 60 * 1000)
            }
        ]
    })

    // Create Weather Alerts
    await prisma.weatherAlert.createMany({
        data: [
            {
                source: 'Sierra Leone Met Office',
                type: 'Heavy Rainfall',
                severity: 'HIGH',
                title: 'Heavy Rainfall Warning - Western Area',
                description: 'Heavy to very heavy rainfall (50-100mm) likely over Western Area during next 24 hours. Risk of flash floods and landslides.',
                affectedRegions: ['Western', 'Western Rural'],
                validFrom: new Date(currentDate.getTime() + 1 * 60 * 60 * 1000),
                validTo: new Date(currentDate.getTime() + 25 * 60 * 60 * 1000),
                isActive: true,
                data: {
                    rainfallAmount: '50-100mm',
                    windSpeed: '15-25 km/h',
                    advisory: 'Avoid low-lying areas, secure loose objects'
                }
            }
        ]
    })
}

main()
    .catch((e) => {
        console.error('Seeding error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })