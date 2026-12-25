# AWS Section 5 — todo

## 1

He says repeated "Up to 7 per AZ" where does this limit come from

## 2

Try to set-up ASG.  We would have to look at the metrics available because CPU utilization of xx% will be difficult.   But we want to understand the metrics available to us.

## 3

When playing with Autoscaling review in depth the __Instance scale-in protection__

## 4

Implement AutoScaling Instance Refresh.
Understand the whole process(es).  "instance refresh" is just a process in ASG that can be used to upgrade AMI.

Understand and demonstrate health check failure.  Can send from instance or ELB health or EC2 health

## 5

Use ECS to run a service and perform a task. 

Be careful of costs, consider the aws local thingy, forgetting the name.


ECS, How to make a call from a docker container to an AWS service (s3, rds)? Specifically what IAM roles are needed?

How do we get secrets from within task/service? What are the IAM requirements?


Understand how/what Dynamic Port Mapping works.  

Set up ALB to with ECS 

Understand the differences between networking modes
Understand Service Auto Scaling - this sounds like a significant overlap with Lambda.

Understand how/where application logging will go.  I assume we run an agent for whichever logging service?

## 6

See if you can pull a node js container from the public repo.  Can I use them locally or only on AWS?

Better understand what basic scanning looks for.  Lectures says CVE, but for OS and/or programming langues?  The enhanced scanning says programming languages and OS, I guess the question is what are CVE? Common Vulnerability ???. 


How to prevent a vulnerable image from deploying (62/3:51)

## 7

Know the difference between EKS and ECS.

Know EKS Node Types (Manged Node Group, Self Managed Node, Fargate)

## 8

Understand the Pod Instance relationship.
Understand how to call AWS Services (s3, rds) from within __EKS Pod__
Understand Node/Pod Capacity and the HPA (autoscaler)
Understand how to add Load Balancer for EKS, - Understand the difference why's and what-for's of NLB ALB (4:30)

## 9

Set-up a lambda function - maybe also layers.  Use codeDeploy to manage updating (66/5:00).  See execution logging (this is a dataEvent). fetch a file from S3

Understand why/when Fargate would be preferred over Lambda


Update question(s) regarding limits.  AI didn't cover all the limits. RAM/CPU/Timeout etc.


Understand concurrency/reserved/throttle (66/4:00)

Verify AI question about about tracing... I don't recall the question mentions x-ray required

## 10

Build a lambda, A) standard, B) Step function, C) Durable Function

## 11

Deploy lambda such that it can access a private resource (secrete or rds) and the internet (67/1:28)

Use fixed IP (so target api can filter/block on IP, requires Nat-g, IW-G, elastic IP)

Observe executions in cloudwatch logs.

Set up DLQ for failed lambda calls(67/4:38)

Understand how to do immediate/batch execution using S3, SNS, SQS, Lambda.  What happens with failures?

See how provisioned concurrency removes cold starts, when will that not work
67/3:38

## 12

Setup ALB for websockets - see it work with a real back-and-forth chat client.

Play with GWLB (layer 3), what is it?

## 13

Sent up ALB to do user authentication.

## 14

Build a simple API-G to Lambda to build out your developer story for Kaspien.  Touch on req/res transformation, CORS, Authentication.


Touch stages, deployments and reverts, caching API response.

Will want/need to SSL using xxx.terarychambers.com 

users must be authenticated using one of the API-G options


How do to implement logging API-G

## 15

Build (on paper) a Chat app, utilizing websocket and redis (DynamoDB review costs functionality differences).

## 16

Build chat app (maybe on paper) to compare AppSync to API-G for chat

## 17

Review alias dns records.. maps only to aws resource.. this  is a specific thing to aws? can map root domain name (example.com)?

TTL not required for ALIAS - why? (important)

Look at fail-over routing.. How often are health checks done?  If they are infrequent then it would seem so useful?  If there is a failure it should be detected and resolved.  If it's frequent, is that expensive?


the question above mentions routing policies but doesn't mention geolocation routing
geoproximity

understand geoproximity the diagram kinda made sense but it wasn't clear that west coast users would go to the west coast.. or I missed it

## 18

Public/Private zones - at least consider standing-up both.  You  have a public hosted zone, you could set up a private hosted zone and simple query...  It's probably not worth it, we can take AWS's word for it, but see how it is set up.

Understand the mechanics of DNSSEC... An encrypted UDP payload? I guess?

Why would you log DNS queries?  For monitoring?

Consider setting up DNS health checks.. He said instance fail-over but I suspect there is some time between health checks?

## 19

Health check that monitors cWatch?  Don't necessarily need to set-up, but have a look to see what it would take.

What are the costs of health checks?

## 20

He said Hybrid DNS comes up a lot in the EXAM.  I suspect  will not need to spend too much time on it.  Its related to linking on-prem DNS to private/public DNS within AWS.  Although quite useful I suppose, I think it's more for enterprise/government level stuff and the concepts are kinda obtuse.

## 21

The concept is that inbound traffic goes from public edge into internal AWS network to your location.  Underlying theory is that AWS's network will be faster than the internet, maybe also better protected?

## 22

Need to memorize the various patterns.. this is __IMPORTANT__ and will be on the __EXAM__.   Just need to understand the patterns pros/cons

Understand pre-warm the ALB, what is the benefit how is done, more importantly __why__ is it necessary.. What about the ALB causes slow-at-start?

## 23

Play with a localzone EC2 launch.. It doesn't necessary have to go live but at least look at it
