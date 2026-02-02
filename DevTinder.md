1. Signup
2. Login
3. Update your profile
4. Feed Page - explore
5. Send Connection Req
6. See our Matches
7. See the request we have send / received
8. Update your profile

### DB Design

- User - firstName,lastName,Age,Emailid,password,gender
- ConnectionRequest - from UserID , to UserId , status = Pending

### API

POST /signup
POST /login
GET /profile
POST /profile
PATCH /profile
DELETE /profile
POST /sendRequest -ignore -interested
POST /reviewRequest -accept -reject
GET /requests
GET /connections


the caret (^) allows minor and patch updates, while the tilde (~) allows only patch updates
~4.19.2 (tilda) Allows versions from 1.2.3 to <1.3.0.
^4.19.2 (caret) Allows versions from 1.2.3 to <2.0.0.

1.0.0 - patch (small change,bugfix)

![HW & Learn](image-3.png)


